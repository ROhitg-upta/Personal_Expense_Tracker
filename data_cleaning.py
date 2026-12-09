"""Data cleaning and normalization pipeline for personal expense transactions."""

from __future__ import annotations

from pathlib import Path
from typing import Dict, Tuple
import pandas as pd


REQUIRED_COLUMNS = ("date", "type", "amount")

CANONICAL_CATEGORIES: Dict[str, str] = {
    "housing & rent": "Housing & Rent",
    "food & dining": "Food & Dining",
    "transportation": "Transportation",
    "utilities & bills": "Utilities & Bills",
    "shopping": "Shopping",
    "entertainment": "Entertainment",
    "healthcare": "Healthcare",
    "education": "Education",
    "salary": "Salary",
    "freelance": "Freelance",
    "investment": "Investment",
    "other income": "Other Income",
}

KEYWORD_CATEGORY_RULES: Tuple[Tuple[str, str], ...] = (
    ("rent", "Housing & Rent"),
    ("apartment", "Housing & Rent"),
    ("grocer", "Food & Dining"),
    ("meal", "Food & Dining"),
    ("dinner", "Food & Dining"),
    ("lunch", "Food & Dining"),
    ("metro", "Transportation"),
    ("fuel", "Transportation"),
    ("cab", "Transportation"),
    ("train", "Transportation"),
    ("electricity", "Utilities & Bills"),
    ("internet", "Utilities & Bills"),
    ("water", "Utilities & Bills"),
    ("mobile", "Utilities & Bills"),
    ("pharmacy", "Healthcare"),
    ("dental", "Healthcare"),
    ("clinic", "Healthcare"),
    ("medicine", "Healthcare"),
    ("blood", "Healthcare"),
    ("course", "Education"),
    ("book", "Education"),
    ("workshop", "Education"),
    ("semester", "Education"),
    ("cinema", "Entertainment"),
    ("movie", "Entertainment"),
    ("concert", "Entertainment"),
    ("streaming", "Entertainment"),
    ("salary", "Salary"),
    ("freelance", "Freelance"),
    ("consulting", "Freelance"),
    ("dividend", "Investment"),
    ("refund", "Other Income"),
)

CLEANED_COLUMNS = [
    "transaction_id",
    "date",
    "year_month",
    "month_name",
    "type",
    "category",
    "description",
    "amount",
]


def infer_category(description: str, tx_type: str) -> str:
    """Infer a standard category from transaction description keywords."""
    desc_lower = str(description).lower()
    for keyword, category in KEYWORD_CATEGORY_RULES:
        if keyword in desc_lower:
            return category
    return "Other Income" if tx_type == "Income" else "Shopping"


def normalize_category(raw_category: object, description: str, tx_type: str) -> str:
    """Standardize category casing/spacing and fill missing categories."""
    if pd.isna(raw_category) or str(raw_category).strip() == "":
        return infer_category(description, tx_type)
    cleaned = " ".join(str(raw_category).strip().split()).lower()
    if cleaned in CANONICAL_CATEGORIES:
        return CANONICAL_CATEGORIES[cleaned]
    return " ".join(str(raw_category).strip().split()).title()


def _parse_amount_series(series: pd.Series) -> pd.Series:
    """Strip common currency symbols/commas before numeric coercion."""
    cleaned = (
        series.astype("string")
        .str.replace(r"[₹$,\s]", "", regex=True)
        .replace("", pd.NA)
    )
    return pd.to_numeric(cleaned, errors="coerce")


def _assign_missing_transaction_ids(df: pd.DataFrame) -> pd.Series:
    """Assign deterministic fallback IDs to rows lacking a transaction_id."""
    if "transaction_id" not in df.columns:
        ids = pd.Series(pd.NA, index=df.index, dtype="string")
    else:
        ids = df["transaction_id"].astype("string").str.strip()
        ids = ids.replace("", pd.NA)

    existing = set(ids.dropna().tolist())
    counter = 1
    resolved = []
    for val in ids:
        if pd.notna(val):
            resolved.append(str(val))
            continue
        while f"TX-AUTO-{counter:04d}" in existing:
            counter += 1
        auto_id = f"TX-AUTO-{counter:04d}"
        existing.add(auto_id)
        resolved.append(auto_id)
        counter += 1
    return pd.Series(resolved, index=df.index, dtype="string")


def clean_transactions(raw_df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, int]]:
    """
    Clean raw transaction data:
    - Validate required schema columns (date, type, amount)
    - Strip whitespace and currency formatting
    - Parse and validate date and positive numeric amount
    - Drop rows missing critical date or positive amount
    - Deduplicate on non-empty transaction_id and composite transaction signature
    - Normalize transaction type and impute/standardize categories
    """
    missing_cols = [col for col in REQUIRED_COLUMNS if col not in raw_df.columns]
    if missing_cols:
        raise ValueError(f"Missing required column(s) in input CSV: {', '.join(missing_cols)}")

    stats: Dict[str, int] = {
        "raw_rows": int(len(raw_df)),
        "dropped_missing_or_invalid": 0,
        "duplicates_removed": 0,
        "imputed_categories": 0,
        "generated_ids": 0,
        "cleaned_rows": 0,
    }

    if raw_df.empty:
        return pd.DataFrame(columns=CLEANED_COLUMNS), stats

    df = raw_df.copy()

    for col in ("transaction_id", "type", "category", "description"):
        if col in df.columns:
            df[col] = df[col].astype("string").str.strip()
    if "category" not in df.columns:
        df["category"] = pd.Series(pd.NA, index=df.index, dtype="string")
    if "description" not in df.columns:
        df["description"] = pd.Series(pd.NA, index=df.index, dtype="string")

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df["amount"] = _parse_amount_series(df["amount"])

    valid_mask = df["date"].notna() & df["amount"].notna() & (df["amount"] > 0)
    stats["dropped_missing_or_invalid"] = int((~valid_mask).sum())
    df = df.loc[valid_mask].copy()

    if df.empty:
        return pd.DataFrame(columns=CLEANED_COLUMNS), stats

    df["description"] = df["description"].fillna("Miscellaneous Transaction")
    df.loc[df["description"] == "", "description"] = "Miscellaneous Transaction"

    df["type"] = df["type"].fillna("Expense").str.strip().str.title()
    df.loc[~df["type"].isin(["Income", "Expense"]), "type"] = "Expense"

    df["_needs_cat_impute"] = df["category"].isna() | (df["category"].str.strip() == "")
    df["category"] = [
        normalize_category(cat, desc, tx_type)
        for cat, desc, tx_type in zip(df["category"], df["description"], df["type"])
    ]

    before_dedup = len(df)
    if "transaction_id" in df.columns:
        non_empty_id_mask = df["transaction_id"].notna() & (df["transaction_id"] != "")
        dup_id_mask = non_empty_id_mask & df.duplicated(subset=["transaction_id"], keep="first")
        df = df.loc[~dup_id_mask].copy()

    df = df.drop_duplicates(
        subset=["date", "type", "category", "description", "amount"],
        keep="first",
    ).copy()
    stats["duplicates_removed"] = int(before_dedup - len(df))
    stats["imputed_categories"] = int(df["_needs_cat_impute"].sum())

    raw_id_missing = (
        len(df)
        if "transaction_id" not in df.columns
        else int((df["transaction_id"].isna() | (df["transaction_id"] == "")).sum())
    )
    stats["generated_ids"] = raw_id_missing
    df["transaction_id"] = _assign_missing_transaction_ids(df)

    df["year_month"] = df["date"].dt.strftime("%Y-%m")
    df["month_name"] = df["date"].dt.strftime("%b %Y")
    df["date"] = df["date"].dt.strftime("%Y-%m-%d")
    df["amount"] = df["amount"].round(2)

    df = df.sort_values(by=["date", "transaction_id"]).reset_index(drop=True)
    df = df[CLEANED_COLUMNS]
    stats["cleaned_rows"] = int(len(df))
    return df, stats


def load_and_clean_csv(input_path: Path) -> Tuple[pd.DataFrame, Dict[str, int]]:
    """Load raw CSV from disk and return cleaned DataFrame with cleaning summary."""
    raw_df = pd.read_csv(input_path)
    return clean_transactions(raw_df)


if __name__ == "__main__":
    default_input = Path(__file__).resolve().parent / "data" / "raw_transactions.csv"
    cleaned, summary = load_and_clean_csv(default_input)
    print("Data Cleaning Summary:", summary)
    print(cleaned.head())

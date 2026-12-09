"""Automated unit, integration, SQL-equivalence, and Power BI integrity tests."""

from __future__ import annotations

import csv
import re
import sqlite3
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
import pandas as pd


ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from data_cleaning import clean_transactions
from expense_analysis import (
    analyze_expense_outliers,
    build_category_summary,
    build_monthly_summary,
    run_analysis,
)


class TestDataCleaning(unittest.TestCase):
    def test_missing_required_column_raises(self) -> None:
        df = pd.DataFrame({"date": ["2026-06-01"], "type": ["Expense"]})
        with self.assertRaises(ValueError):
            clean_transactions(df)

    def test_empty_dataframe_returns_empty_schema(self) -> None:
        df = pd.DataFrame(columns=["transaction_id", "date", "type", "category", "description", "amount"])
        cleaned, stats = clean_transactions(df)
        self.assertTrue(cleaned.empty)
        self.assertEqual(stats["raw_rows"], 0)
        self.assertEqual(stats["cleaned_rows"], 0)

    def test_currency_formatting_missing_ids_and_deduplication(self) -> None:
        raw = pd.DataFrame(
            [
                {
                    "transaction_id": "TX-1",
                    "date": "2026-06-01",
                    "type": "expense",
                    "category": "  food & dining ",
                    "description": "Lunch Meal",
                    "amount": "₹1,250.50",
                },
                {
                    "transaction_id": "TX-1",
                    "date": "2026-06-01",
                    "type": "Expense",
                    "category": "Food & Dining",
                    "description": "Lunch Meal",
                    "amount": "1250.50",
                },
                {
                    "transaction_id": "",
                    "date": "2026-06-02",
                    "type": "Expense",
                    "category": "",
                    "description": "Pharmacy & Dental",
                    "amount": "900",
                },
                {
                    "transaction_id": "",
                    "date": "2026-06-03",
                    "type": "Expense",
                    "category": "Shopping",
                    "description": "Invalid Negative",
                    "amount": "-50",
                },
            ]
        )
        cleaned, stats = clean_transactions(raw)
        self.assertEqual(stats["dropped_missing_or_invalid"], 1)
        self.assertEqual(stats["duplicates_removed"], 1)
        self.assertEqual(stats["imputed_categories"], 1)
        self.assertEqual(stats["generated_ids"], 1)
        self.assertEqual(len(cleaned), 2)
        self.assertIn("TX-AUTO-0001", cleaned["transaction_id"].tolist())
        self.assertEqual(
            cleaned.loc[cleaned["transaction_id"] == "TX-AUTO-0001", "category"].iloc[0],
            "Healthcare",
        )


class TestExpenseAnalysis(unittest.TestCase):
    def test_zero_income_savings_rate_and_single_row(self) -> None:
        df = pd.DataFrame(
            [
                {
                    "transaction_id": "TX-9001",
                    "date": "2026-06-05",
                    "year_month": "2026-06",
                    "month_name": "Jun 2026",
                    "type": "Expense",
                    "category": "Shopping",
                    "description": "Books",
                    "amount": 1000.0,
                }
            ]
        )
        monthly = build_monthly_summary(df, monthly_budget=5000.0)
        self.assertEqual(monthly.loc[0, "total_income"], 0.0)
        self.assertEqual(monthly.loc[0, "savings_rate_pct"], 0.0)
        self.assertEqual(monthly.loc[0, "budget_status"], "Within Budget")

        cat = build_category_summary(df)
        self.assertEqual(cat.loc[0, "share_pct"], 100.0)

    def test_canonical_pipeline_outputs_and_outliers(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_path = Path(tmpdir)
            results = run_analysis(
                ROOT_DIR / "data" / "raw_transactions.csv",
                tmp_path,
                monthly_budget=35000.0,
                report_path=tmp_path / "report.md",
            )
            self.assertEqual(results["cleaning_stats"]["raw_rows"], 63)
            self.assertEqual(results["cleaning_stats"]["cleaned_rows"], 60)
            self.assertEqual(results["total_income"], 321200.0)
            self.assertEqual(results["total_expenses"], 204500.0)
            self.assertEqual(results["total_savings"], 116700.0)
            self.assertEqual(results["savings_rate_pct"], 36.33)
            self.assertEqual(results["months_over_budget"], ["2026-08", "2026-10", "2026-11"])
            self.assertTrue((tmp_path / "report.md").exists())

            audit = analyze_expense_outliers(pd.read_csv(tmp_path / "cleaned_transactions.csv"))
            self.assertEqual(audit["outlier_count"], 6)
            self.assertEqual(audit["categories"], {"Housing & Rent": 6})


class TestCrossLayerAndArtifacts(unittest.TestCase):
    def test_cross_layer_consistency_and_sql_equivalence(self) -> None:
        with open(ROOT_DIR / "powerbi" / "cleaned_transactions.csv", encoding="utf-8") as f:
            csv_rows = list(csv.DictReader(f))
        csv_set = {
            (r["transaction_id"], r["date"], r["type"], r["category"], r["description"], float(r["amount"]))
            for r in csv_rows
        }

        js_text = (ROOT_DIR / "js" / "sample-data.js").read_text(encoding="utf-8")
        js_matches = re.findall(
            r'\{\s*id:\s*"([^"]+)",\s*date:\s*"([^"]+)",\s*type:\s*"([^"]+)",\s*category:\s*"([^"]+)",\s*description:\s*"([^"]+)",\s*amount:\s*([0-9.]+)\s*\}',
            js_text,
        )
        js_set = {(m[0], m[1], m[2], m[3], m[4], float(m[5])) for m in js_matches}
        self.assertEqual(len(js_set), 60)
        self.assertEqual(csv_set, js_set)

        for sql_name in ("schema.sql", "sample_data.sql", "queries.sql", "budget_check.sql", "run_all.sql"):
            sql_text = (ROOT_DIR / "database" / sql_name).read_text(encoding="utf-8")
            self.assertIn("SET DEFINE OFF;", sql_text.upper(), f"Missing SET DEFINE OFF in {sql_name}")

        sample_sql = (ROOT_DIR / "database" / "sample_data.sql").read_text(encoding="utf-8")
        budget_rows = re.findall(
            r"INSERT INTO BUDGET.*?VALUES\s*\(\s*(\d+)\s*,\s*'([^']+)'\s*,\s*([0-9.]+)\s*\)",
            sample_sql,
            re.S,
        )
        exp_rows = re.findall(
            r"INSERT INTO EXPENSES.*?VALUES\s*\(\s*'([^']+)'\s*,\s*TO_DATE\('([^']+)',\s*'YYYY-MM-DD'\)\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*([0-9.]+)\s*\)",
            sample_sql,
            re.S,
        )
        self.assertEqual(len(budget_rows), 6)
        self.assertEqual(len(exp_rows), 60)
        sql_set = {(e[0], e[1], e[3], e[4], e[5], float(e[6])) for e in exp_rows}
        self.assertEqual(csv_set, sql_set)

        conn = sqlite3.connect(":memory:")
        conn.execute("CREATE TABLE BUDGET (BUDGET_ID INT PRIMARY KEY, BUDGET_MONTH TEXT UNIQUE, BUDGET_LIMIT REAL)")
        conn.execute(
            "CREATE TABLE EXPENSES (TRANSACTION_ID TEXT PRIMARY KEY, TX_DATE TEXT, BUDGET_MONTH TEXT, TRANSACTION_TYPE TEXT, CATEGORY TEXT, DESCRIPTION TEXT, AMOUNT REAL)"
        )
        conn.executemany(
            "INSERT INTO BUDGET VALUES (?, ?, ?)",
            [(int(b[0]), b[1], float(b[2])) for b in budget_rows],
        )
        conn.executemany(
            "INSERT INTO EXPENSES VALUES (?, ?, ?, ?, ?, ?, ?)",
            [(e[0], e[1], e[2], e[3], e[4], e[5], float(e[6])) for e in exp_rows],
        )

        income, expenses, savings = conn.execute(
            """
            SELECT
                COALESCE(SUM(CASE WHEN TRANSACTION_TYPE = 'Income' THEN AMOUNT ELSE 0 END), 0),
                COALESCE(SUM(CASE WHEN TRANSACTION_TYPE = 'Expense' THEN AMOUNT ELSE 0 END), 0),
                COALESCE(SUM(CASE WHEN TRANSACTION_TYPE = 'Income' THEN AMOUNT ELSE -AMOUNT END), 0)
            FROM EXPENSES
            """
        ).fetchone()
        self.assertEqual((income, expenses, savings), (321200.0, 204500.0, 116700.0))

        monthly_sql = conn.execute(
            """
            SELECT
                b.BUDGET_MONTH,
                COALESCE(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0) AS EXP,
                CASE
                    WHEN COALESCE(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0) > b.BUDGET_LIMIT THEN 'EXCEEDED'
                    ELSE 'WITHIN BUDGET'
                END AS STATUS
            FROM BUDGET b
            LEFT JOIN EXPENSES e ON b.BUDGET_MONTH = e.BUDGET_MONTH
            GROUP BY b.BUDGET_MONTH, b.BUDGET_LIMIT
            ORDER BY b.BUDGET_MONTH
            """
        ).fetchall()
        exceeded = [row[0] for row in monthly_sql if row[2] == "EXCEEDED"]
        self.assertEqual(exceeded, ["2026-08", "2026-10", "2026-11"])

    def test_pbix_archive_integrity(self) -> None:
        pbix = ROOT_DIR / "powerbi" / "Personal_Expense_Tracker.pbix"
        self.assertTrue(pbix.exists())
        self.assertTrue(zipfile.is_zipfile(pbix))
        with zipfile.ZipFile(pbix) as z:
            names = z.namelist()
            self.assertIn("DataModel", names)
            self.assertIn("Report/StaticResources/RegisteredResources/theme.json", names)
            visuals = [n for n in names if n.endswith("/visual.json")]
            self.assertEqual(len(visuals), 12)


if __name__ == "__main__":
    unittest.main()

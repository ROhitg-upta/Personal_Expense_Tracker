# Power BI Dashboard Build Guide

This folder contains the completed [`Personal_Expense_Tracker.pbix`](./Personal_Expense_Tracker.pbix) report along with all cleaned CSV datasets, DAX measures, and custom theme files used to build the **Personal Expense Tracker and Budget Dashboard** in **Microsoft Power BI Desktop**.

> **Included Artifact:** [`powerbi/Personal_Expense_Tracker.pbix`](./Personal_Expense_Tracker.pbix) is already built, saved, and reopen-verified in Power BI Desktop (12 visuals, 8 formatted DAX measures, `theme.json` applied). Follow the steps below whenever you want to inspect, modify, or rebuild it from scratch.

---

## 1. Datasets Included in `powerbi/`

| File | Role in Model | Description |
| :--- | :--- | :--- |
| `cleaned_transactions.csv` | Fact Table | 60 cleaned transactions (`2026-06` to `2026-11`) with normalized categories and `year_month`. |
| `budget_targets.csv` | Dimension / Target Table | Monthly budget limits (`budget_month`, `month_name`, `budget_limit`). |
| `monthly_summary.csv` | Pre-aggregated Reference | Monthly income, expenses, savings, savings rate, and budget status. |
| `category_summary.csv` | Pre-aggregated Reference | Expense totals, transaction counts, averages, and percentage shares by category. |
| `monthly_category_breakdown.csv` | Matrix Reference | Month-by-category spending breakdown for cross-validation. |

---

## 2. Step-by-Step Data Import Instructions

1. Open **Microsoft Power BI Desktop** (or open `Personal_Expense_Tracker.pbix` directly).
2. For a clean rebuild, click **Home -> Get Data -> Text/CSV**.
3. Import **`cleaned_transactions.csv`**, click **Transform Data** to open Power Query Editor, and verify column types:
   - `transaction_id`: Text
   - `date`: Date
   - `year_month`: Text (`YYYY-MM`)
   - `month_name`: Text
   - `type`: Text
   - `category`: Text
   - `description`: Text
   - `amount`: Fixed Decimal Number (or Decimal Number)
4. Click **Home -> New Source -> Text/CSV** inside Power Query and import **`budget_targets.csv`**:
   - `budget_id`: Whole Number
   - `budget_month`: Text (`YYYY-MM`)
   - `month_name`: Text
   - `budget_limit`: Fixed Decimal Number
5. Click **Close & Apply**.
6. In **Data View**, select `cleaned_transactions[month_name]` -> **Column tools -> Sort by column -> `year_month`** (and set `budget_targets[month_name]` sorted by `budget_month`) so months appear chronologically (`Jun 2026` through `Nov 2026`).

---

## 3. Required Data Model Relationship

Open **Model View** and verify the active relationship:

- **From Table:** `budget_targets` (`budget_month`, Text `YYYY-MM`)
- **To Table:** `cleaned_transactions` (`year_month`, Text `YYYY-MM`)
- **Cardinality:** One-to-Many (`1 : *`)
- **Cross-filter direction:** Single (`budget_targets` filters `cleaned_transactions`)
- **Make this relationship active:** Checked

*(Both relationship key columns must share the `Text` data type so filtering by `budget_targets[month_name]` cleanly propagates to `cleaned_transactions`.)*

---

## 4. DAX Measures (`dax_measures.dax`)

In **Report View** or **Data View**, inside `cleaned_transactions`, create/verify the 8 measures from [`dax_measures.dax`](./dax_measures.dax):

- `Total Income` (`₹3,21,200.00` expected across all months)
- `Total Expenses` (`₹2,04,500.00` expected across all months)
- `Total Savings` (`₹1,16,700.00` expected across all months)
- `Savings Rate %` (`36.33%` expected; format as Percentage with 2 decimal places)
- `Monthly Budget` (`₹35,000.00` per month via `AVERAGE(budget_targets[budget_limit])`)
- `Budget Variance` (`+₹5,500.00` overall; per-month values match `monthly_summary.csv`)
- `Budget Utilization %` (`97.38%` overall)
- `Budget Status` (`Exceeded`, `Near Limit`, `Within Budget`)

Format all currency measures as **₹#,##0.00** (Currency, 2 decimal places).

---

## 5. Visual Theme (`theme.json`)

1. Go to **View -> Themes (dropdown) -> Browse for themes**.
2. Select **`powerbi/theme.json`**.
3. This applies white card backgrounds (`#FFFFFF`), slate page canvas (`#F8FAFC`), dark navy typography (`#0F172A`), and green accents (`#16A34A`).

---

## 6. Dashboard Visuals & 12-Visual Layout (1920 × 1080)

### Row 1: Header & Slicers
- **Title Text Box:** `Personal Expense Tracker & Budget Dashboard`
- **Slicer 1 (Dropdown):** `budget_targets[month_name]` (`Month Filter`)
- **Slicer 2 (Dropdown):** `cleaned_transactions[category]` (`Category Filter`)

### Row 2: Five KPI Cards
1. **Card 1 — Total Income:** `[Total Income]` (`₹3,21,200.00`)
2. **Card 2 — Total Expenses:** `[Total Expenses]` (`₹2,04,500.00`)
3. **Card 3 — Total Savings:** `[Total Savings]` (`₹1,16,700.00`)
4. **Card 4 — Savings Rate %:** `[Savings Rate %]` (`36.33%`)
5. **Card 5 — Monthly Budget:** `[Monthly Budget]` (`₹35,000.00`)

### Row 3: Monthly Trends
1. **Monthly Income vs. Expenses (Clustered Column Chart):**
   - X-axis: `budget_targets[month_name]`
   - Y-axis: `[Total Income]` and `[Total Expenses]`
2. **Monthly Expenses vs. Budget (Line Chart):**
   - X-axis: `budget_targets[month_name]`
   - Y-axis: `[Total Expenses]` (solid green) and `[Monthly Budget]` (dashed red `#DC2626`)

### Row 4: Category Breakdown & Summary Table
1. **Category-Wise Expenses (Donut Chart):**
   - Legend/Category: `cleaned_transactions[category]`
   - Values: `[Total Expenses]` (`Housing & Rent` = `35.21%`)
2. **Category & Cashflow Summary (Table):**
   - Columns: `cleaned_transactions[category]`, `cleaned_transactions[type]`, `[Total Income]`, `[Total Expenses]`, `[Total Savings]`, sorted descending by `[Total Expenses]`.

---

## 7. Save & Verify

1. Click **File -> Save As -> `powerbi/Personal_Expense_Tracker.pbix`**.
2. Confirm unfiltered KPI cards match Python & Oracle outputs:
   - **Total Income:** `₹3,21,200.00`
   - **Total Expenses:** `₹2,04,500.00`
   - **Total Savings:** `₹1,16,700.00` (`36.33%`)
   - **Months Exceeding ₹35,000 Budget:** `Aug 2026`, `Oct 2026`, `Nov 2026`

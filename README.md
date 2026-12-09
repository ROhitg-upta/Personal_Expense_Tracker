# Personal Expense Tracker and Budget Dashboard

An end-to-end **College Data Analyst Project** combining a responsive web-based Personal Expense Tracker, an automated Python & Pandas ETL and quality-audit pipeline, an Oracle SQL & PL/SQL database layer, automated verification tests, and a verified Microsoft Power BI Desktop report.

---

## 1. Project Introduction

Effective personal financial management requires capturing daily income and expense transactions, monitoring spending against monthly budgets, and transforming raw transaction logs into actionable analytical insights. **Personal Expense Tracker and Budget Dashboard** delivers a unified workflow spanning interactive frontend transaction entry and CSV import/export, automated data cleaning and statistical aggregation in Python, relational storage and budget auditing in Oracle Database, and executive BI visualization in Power BI.

## 2. Problem Statement

Individuals and students frequently track expenses using fragmented spreadsheets or manual notes, leading to:
- Inconsistent category labels, currency-formatted strings, missing fields, and duplicate records.
- Delayed awareness of monthly budget overruns.
- Lack of integrated KPIs connecting daily transaction tracking with historical trend analysis and database-backed auditing.

## 3. Objectives

- Build a responsive, browser-based Personal Expense Tracker with real-time KPI cards, interactive charts, budget warnings, CSV import/export, Undo protection, and `localStorage` persistence.
- Implement a reproducible Python & Pandas pipeline to clean raw transaction CSVs, standardize categories, audit expense outliers, calculate monthly and category-level metrics, and export Power BI-ready datasets plus a Data Quality Report.
- Design a normalized Oracle SQL schema (`BUDGET` and `EXPENSES`), reporting view (`V_MONTHLY_BUDGET_SUMMARY`), analytical reporting queries (`OVER()`, `LAG()`), and a PL/SQL stored procedure (`check_monthly_budget`) for automated budget threshold alerts.
- Deliver a verified Power BI Desktop report (`Personal_Expense_Tracker.pbix`) with 8 DAX measures, custom theme, and full build documentation.
- Guarantee 100% numerical consistency across the frontend dataset, Python CSV exports, Oracle SQL scripts, and Power BI via an automated `unittest` suite.

## 4. Features

- **Frontend Financial Dashboard (`index.html`)**
  - Four live KPI cards: **Total Income**, **Total Expenses**, **Total Savings** (with savings rate %), and editable **Monthly Budget** with inline validation.
  - Add and delete Income/Expense transactions with dynamic category selection, local-timezone default dates, and non-blocking **Undo** toast notifications.
  - Real-time **Budget Limit Warning** banner and utilization progress bar (`Within Budget`, `Approaching Limit >= 80%`, `Budget Exceeded > 100%`).
  - Interactive HTML5 Canvas **Monthly Spending vs. Budget** bar chart (with crisp pill budget label) and **Category-Wise Expenses** donut chart with XSS-safe hover tooltips.
  - Filterable Transaction History (by period, type, category, and search query) plus **Import CSV** (with client-side cleaning & deduplication), **Export CSV**, **Reset Sample Data**, and **Clear All** (with Undo).
  - Persistent client-side storage via browser `localStorage`.
- **Python Data Analysis (`data_cleaning.py`, `expense_analysis.py`)**
  - Automated CSV ingestion, column validation, currency string parsing, whitespace/casing normalization, fallback ID generation, keyword-based category imputation, and duplicate removal.
  - Monthly income, expense, savings, savings rate, month-over-month expense change, budget variance calculations, and Tukey 1.5x IQR expense outlier audit (`docs/data_quality_report.md`).
  - Multi-table CSV exports formatted for Power BI.
- **Oracle SQL & PL/SQL (`database/`)**
  - `BUDGET` and `EXPENSES` tables with primary keys, foreign key constraint, check constraints, analytical indexes, and `V_MONTHLY_BUDGET_SUMMARY` view.
  - `SET DEFINE OFF;` enabled across scripts for clean SQL Developer F5 execution with `&` category names.
  - Six analytical SQL queries (including `OVER()` share % and `LAG()` MoM trend), PL/SQL budget audit procedure (`check_monthly_budget`), and single-step `run_all.sql`.
- **Power BI Report (`powerbi/`)**
  - Verified [`Personal_Expense_Tracker.pbix`](./powerbi/Personal_Expense_Tracker.pbix) with 12 visuals, 8 formatted DAX measures (`dax_measures.dax`), 5 cleaned CSV datasets, custom JSON theme (`theme.json`), and build guide.

## 5. Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Responsive Grid/Flexbox), Vanilla JavaScript (ES6+), HTML5 Canvas, `localStorage` |
| **Data Analysis & Testing** | Python 3, Pandas, `unittest`, `sqlite3` |
| **Database** | Oracle SQL, Oracle PL/SQL (`DBMS_OUTPUT`), Analytic Window Functions |
| **Business Intelligence** | Microsoft Power BI Desktop, DAX, Power Query |
| **Version Control** | Git |

## 6. Folder Structure

```text
personal-expense-tracker/
├── index.html                          # Main web dashboard entry point
├── css/
│   └── styles.css                      # Clean white, dark navy & green responsive styling
├── js/
│   ├── sample-data.js                  # Canonical 60-transaction dataset & defaults
│   ├── charts.js                       # Zero-dependency Canvas monthly & category charts
│   └── app.js                          # State management, CSV import/export, Undo & localStorage
├── data/
│   └── raw_transactions.csv            # Raw 63-row sample CSV (with dirty test cases)
├── data_cleaning.py                    # Pandas cleaning, deduplication & imputation module
├── expense_analysis.py                 # Main Python analysis, quality report & Power BI export script
├── requirements.txt                    # Python package dependencies
├── database/
│   ├── schema.sql                      # Oracle DDL for BUDGET, EXPENSES & V_MONTHLY_BUDGET_SUMMARY
│   ├── sample_data.sql                 # Oracle INSERT script (SET DEFINE OFF; 6 budgets, 60 rows)
│   ├── queries.sql                     # 6 analytical KPI, category, monthly & LAG() MoM queries
│   ├── budget_check.sql                # PL/SQL procedure check_monthly_budget
│   └── run_all.sql                     # Master SQL Developer (F5) / SQL*Plus runner script
├── powerbi/
│   ├── Personal_Expense_Tracker.pbix   # Completed & verified Power BI report (12 visuals)
│   ├── cleaned_transactions.csv        # Exported fact table (60 rows)
│   ├── budget_targets.csv              # Exported monthly budget targets (6 rows)
│   ├── monthly_summary.csv             # Exported monthly KPI summary (6 rows)
│   ├── category_summary.csv            # Exported category breakdown (8 categories)
│   ├── monthly_category_breakdown.csv  # Exported month x category matrix
│   ├── dax_measures.dax                # Ready-to-use Power BI DAX measures (8 measures)
│   ├── theme.json                      # Power BI clean white/navy/green theme
│   └── powerbi_dashboard_guide.md      # Power BI Desktop build & model reference guide
├── tests/
│   ├── __init__.py
│   └── test_project.py                 # Automated unit, cross-layer, SQL & PBIX tests
├── docs/
│   ├── project_report.md               # Formal college submission report + 60-sec viva script
│   ├── data_quality_report.md          # Auto-generated cleaning & IQR outlier audit report
│   └── screenshots/
│       ├── dashboard_overview.png      # Desktop KPI, alert & charts screenshot
│       ├── dashboard_transactions.png  # Transaction history & filters screenshot
│       └── powerbi_dashboard.png       # Completed Power BI Desktop dashboard screenshot
├── FINAL_SUBMISSION_CHECKLIST.md       # Final submission & verification checklist
├── .gitignore
└── README.md
```

## 7. System Architecture

```text
+--------------------------+   Import/Export CSV    +---------------------------+
|   Frontend Web App       | <--------------------> |   Raw Transaction CSV     |
| (HTML/CSS/JS + Canvas)   |                        | (data/raw_transactions)   |
|  - localStorage + Undo   |                        +-------------+-------------+
+--------------------------+                                      |
                                                                  v
+--------------------------+                        +---------------------------+
|   Oracle Database        |                        |   Python & Pandas ETL     |
|  - schema.sql + View     |                        |  - data_cleaning.py       |
|  - sample_data.sql       |                        |  - expense_analysis.py    |
|  - queries.sql (LAG/OVER)|                        |  - data_quality_report.md |
|  - budget_check.sql      |                        +-------------+-------------+
+--------------------------+                                      |
                                                                  v
                                                    +---------------------------+
                                                    |   Power BI Report         |
                                                    |  - Personal_Expense_Tracker.pbix
                                                    |  - powerbi/*.csv + DAX    |
                                                    +---------------------------+
```

## 8. Database Design

The Oracle relational model (`database/schema.sql`) uses two linked tables and one reporting view:

1. **`BUDGET`**:
   - `BUDGET_ID` (`NUMBER(10)`, Primary Key)
   - `BUDGET_MONTH` (`CHAR(7)`, Unique, `YYYY-MM` format check)
   - `BUDGET_LIMIT` (`NUMBER(12, 2)`, Positive check)
   - `CREATED_AT` (`DATE`, Default `SYSDATE`)
2. **`EXPENSES`**:
   - `TRANSACTION_ID` (`VARCHAR2(20)`, Primary Key)
   - `TX_DATE` (`DATE`, Not Null)
   - `BUDGET_MONTH` (`CHAR(7)`, Foreign Key referencing `BUDGET(BUDGET_MONTH)`)
   - `TRANSACTION_TYPE` (`VARCHAR2(10)`, Check `'Income'` or `'Expense'`)
   - `CATEGORY` (`VARCHAR2(50)`, Not Null)
   - `DESCRIPTION` (`VARCHAR2(200)`, Not Null)
   - `AMOUNT` (`NUMBER(12, 2)`, Positive check)
3. **`V_MONTHLY_BUDGET_SUMMARY`** (View):
   - Aggregates monthly income, expenses, savings, budget variance, utilization %, and 3-tier status (`EXCEEDED`, `NEAR LIMIT`, `WITHIN BUDGET`).

A PL/SQL stored procedure `check_monthly_budget(p_month)` in `database/budget_check.sql` audits a target month's expenses against `BUDGET_LIMIT` and outputs `STATUS OK`, `CAUTION` (`>= 80%`), or `WARNING: Budget limit EXCEEDED` via `DBMS_OUTPUT`.

## 9. Python Methodology

1. **Ingestion & Validation (`data_cleaning.py`)**: Validates required schema columns (`date`, `type`, `amount`) in `data/raw_transactions.csv` (`63` raw rows) and parses currency-formatted strings.
2. **Missing Value Handling & Imputation**: Drops rows missing a valid date or positive amount (`1` corrupted row removed); fills empty descriptions; infers missing categories from description keywords (`1` missing category imputed as `Healthcare`); generates deterministic fallback IDs if `transaction_id` is absent; standardizes casing.
3. **Deduplication**: Removes duplicate transactions by non-empty `transaction_id` and composite transaction fields (`2` duplicate rows removed), yielding `60` clean canonical rows.
4. **Aggregation, Outlier Audit & Export (`expense_analysis.py`)**: Computes overall KPIs, monthly summary (`monthly_summary.csv`), category breakdown (`category_summary.csv`), month-category breakdown (`monthly_category_breakdown.csv`), budget targets (`budget_targets.csv`) into `powerbi/`, and writes the Tukey 1.5x IQR outlier & quality audit to [`docs/data_quality_report.md`](docs/data_quality_report.md).

## 10. Power BI Dashboard Details

All Power BI resources are stored in [`powerbi/`](./powerbi/):
- **Report File**: [`powerbi/Personal_Expense_Tracker.pbix`](./powerbi/Personal_Expense_Tracker.pbix) (saved and reopen-verified in Power BI Desktop).
- **Data Model**: One-to-many (`1:*`) single-direction relationship from `budget_targets[budget_month]` to `cleaned_transactions[year_month]`, with 8 formatted DAX measures (`Total Income`, `Total Expenses`, `Total Savings`, `Savings Rate %`, `Monthly Budget`, `Budget Variance`, `Budget Utilization %`, `Budget Status`).
- **Visuals (12 total)**: Title header, Month & Category dropdown slicers, 5 KPI Cards, Monthly Income vs. Expenses Clustered Column Chart, Monthly Expenses vs. Budget Line Chart, Category-Wise Expenses Donut Chart, and Category & Cashflow Summary Table styled with [`powerbi/theme.json`](./powerbi/theme.json).

## 11. Setup & Installation

1. Clone the repository and enter the project folder:
   ```bash
   git clone https://github.com/ROhitg-upta/Personal_Expense_Tracker.git
   cd Personal_Expense_Tracker
   ```
2. Install Python dependencies (Python 3.10+ recommended):
   ```bash
   pip install -r requirements.txt
   ```

## 12. How to Run & Test the Project

### A. Run the Frontend Dashboard
Open `index.html` directly in any modern web browser, or serve locally via Python:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

### B. Run the Python Data Analysis Pipeline
```bash
python expense_analysis.py
```
Optional arguments:
```bash
python expense_analysis.py --input data/raw_transactions.csv --output-dir powerbi --budget 35000 --report docs/data_quality_report.md
```

### C. Run the Automated Test Suite
```bash
python -m unittest discover -s tests -v
```
Verifies cleaning edge cases, zero-income/single-row math, `60/60` cross-layer consistency (`JS == CSV == SQL`), SQLite query equivalence, `SET DEFINE OFF;` coverage, and `.pbix` archive integrity.

### D. Run Oracle SQL & PL/SQL Scripts
Execute the master script from the project root inside Oracle SQL*Plus or SQL Developer (press **F5**):
```sql
@database/run_all.sql
```
*(Or execute `schema.sql`, `sample_data.sql`, `queries.sql`, and `budget_check.sql` in order with `SET DEFINE OFF;` and `SET SERVEROUTPUT ON;`.)*

## 13. Dashboard Screenshots

### Financial Overview, Budget Alert & Interactive Charts
![Dashboard Overview](docs/screenshots/dashboard_overview.png)

### Transaction History & Multi-Filter Table
![Transaction History](docs/screenshots/dashboard_transactions.png)

### Power BI Desktop Dashboard
![Power BI Dashboard](docs/screenshots/powerbi_dashboard.png)

## 14. Results

Across the 6-month canonical dataset (**June 2026 – November 2026**, `60` cleaned transactions with a monthly budget of **₹35,000.00**):

- **Total Income:** ₹3,21,200.00 (`12` income entries)
- **Total Expenses:** ₹2,04,500.00 (`48` expense entries)
- **Total Savings:** ₹1,16,700.00 (**36.33%** overall savings rate)
- **Top Expense Category:** `Housing & Rent` — ₹72,000.00 (**35.21%** of total expenses), followed by `Food & Dining` at ₹35,300.00 (**17.26%**)
- **Months Exceeding ₹35,000 Budget:**
  - `2026-08` (Aug 2026): ₹36,450.00 (Over by ₹1,450.00)
  - `2026-10` (Oct 2026): ₹36,200.00 (Over by ₹1,200.00)
  - `2026-11` (Nov 2026): ₹37,700.00 (Over by ₹2,700.00)

## 15. Conclusion & Future Scope

The project demonstrates a verified Data Analyst workflow—from interactive client-side expense capture to automated Pandas ETL cleaning, Oracle relational database querying and PL/SQL budget enforcement, automated testing, and executive BI dashboarding—with exact numerical consistency across all layers.

Future enhancements include connecting the frontend to an Oracle-backed REST API, automated bank/UPI statement ingestion, and time-series expense forecasting.

---

**Author:** Rohit Kumar Gupta (`Roll No: 2500320100942` | `Admission No: 2025B01010675` | `rohit.25b01010675@abes.ac.in`)


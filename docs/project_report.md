# Project Report: Personal Expense Tracker and Budget Dashboard

**Project Title:** Personal Expense Tracker and Budget Dashboard  
**Domain:** Data Analytics, Web Application Development & Relational Database Management  
**Author:** Rohit Kumar Gupta  
**Roll Number:** `2500320100942`  
**Admission Number:** `2025B01010675`  
**Email:** `rohit.25b01010675@abes.ac.in`  
**Repository:** `https://github.com/ROhitg-upta/Personal_Expense_Tracker`  

---

## Abstract

Personal financial discipline depends on timely visibility into cash inflows, recurring obligations, discretionary spending, and budget adherence. This project designs and implements an end-to-end **Personal Expense Tracker and Budget Dashboard** tailored as a complete Data Analyst solution. The system integrates four cohesive layers: (1) an interactive, responsive web dashboard built with HTML5, CSS3, JavaScript, and HTML5 Canvas featuring `localStorage` persistence, CSV import/export, and non-blocking undo controls; (2) a Python and Pandas ETL pipeline (`data_cleaning.py` and `expense_analysis.py`) that ingests raw transaction logs, resolves missing values, removes duplicates, normalizes categories, audits outliers via Tukey's 1.5x IQR method, and exports structured analytical tables; (3) an Oracle Database schema (`BUDGET` and `EXPENSES`), reporting view (`V_MONTHLY_BUDGET_SUMMARY`), analytical SQL queries with window functions (`OVER()`, `LAG()`), and a PL/SQL stored procedure (`check_monthly_budget`) for automated budget auditing; and (4) a verified Power BI Desktop report (`Personal_Expense_Tracker.pbix`) built on cleaned datasets, 8 DAX measures, and a custom JSON theme. Across the 6-month evaluation dataset (June 2026 – November 2026, 60 cleaned transactions), the system maintains 100% cross-layer numerical consistency: ₹3,21,200.00 total income, ₹2,04,500.00 total expenses, ₹1,16,700.00 net savings (36.33% savings rate), and accurate detection of budget overruns in August, October, and November 2026.

---

## 1. Introduction

With the rapid growth of digital payments, individuals generate dozens of financial transactions every month across rent, groceries, utilities, transit, education, healthcare, and entertainment. Without structured tracking and analytical summarization, small recurring expenses accumulate unnoticed, eroding monthly savings goals.

The **Personal Expense Tracker and Budget Dashboard** bridges everyday personal finance tracking with enterprise-style data analytics practices. Rather than treating web development, Python analytics, SQL databases, and Business Intelligence as isolated exercises, this project unifies them around a single canonical financial data model.

---

## 2. Problem Statement

Conventional expense tracking methods suffer from three core limitations:
1. **Unstructured Raw Data:** Manual spreadsheets frequently contain duplicate rows, inconsistent category spellings (e.g., `"food & dining"` vs. `"Food & Dining"`), missing category labels, currency symbols inside numeric fields, and corrupted entries.
2. **Reactive Budgeting:** Users typically discover overspending only after the month ends because real-time budget threshold alerts are absent.
3. **Disconnected Tooling:** Front-end entry tools rarely export clean schemas aligned with relational databases (Oracle) and BI tools (Power BI).

---

## 3. Objectives

- Develop a clean, responsive financial web dashboard supporting transaction creation, deletion with Undo, RFC-4180 CSV import/export, filtering, editable monthly budgets, visual charts, and `localStorage` persistence.
- Build a defensive Python & Pandas cleaning and analysis pipeline handling currency formatting, missing IDs, missing categories, deduplication, Tukey IQR outlier auditing, and automated markdown quality reporting.
- Implement an Oracle SQL relational database schema with referential integrity, reporting view `V_MONTHLY_BUDGET_SUMMARY`, analytic SQL queries (`OVER()`, `LAG()`), and a PL/SQL budget monitoring procedure.
- Deliver a verified Power BI Desktop `.pbix` report backed by cleaned CSV datasets, 8 DAX measures, and custom theme styling.
- Validate end-to-end correctness through an automated `unittest` suite and cross-layer SQL equivalence verification.

---

## 4. System Architecture & Data Flow

The architecture follows a four-stage analytics lifecycle:

1. **Data Capture Layer (Frontend Dashboard):**
   - Built with semantic HTML5 (`index.html`), clean white/navy/green CSS (`css/styles.css`), modular JavaScript (`js/app.js`, `js/charts.js`, `js/sample-data.js`).
   - Stores transactions and monthly budget limits in browser `localStorage`, imports messy/cleaned CSVs with client-side normalization, and exports RFC-4180 CSV (`expense_transactions.csv`).
2. **ETL & Analytical Processing Layer (Python & Pandas):**
   - `data_cleaning.py` validates required columns, parses currency strings, drops invalid records, imputes missing categories, generates fallback IDs if missing, and removes duplicates.
   - `expense_analysis.py` computes monthly summaries, category aggregations, savings metrics, IQR outlier audits, writes five clean CSV outputs to `powerbi/`, and outputs `docs/data_quality_report.md`.
3. **Database & Business Logic Layer (Oracle SQL & PL/SQL):**
   - `database/schema.sql` establishes normalized `BUDGET` and `EXPENSES` tables plus reporting view `V_MONTHLY_BUDGET_SUMMARY`.
   - `database/sample_data.sql` (`SET DEFINE OFF;` enabled for `&` strings) loads the 6-month canonical dataset.
   - `database/queries.sql` answers 6 core KPI, category, budget utilization, and MoM trend questions.
   - `database/budget_check.sql` enforces programmatic budget audits via PL/SQL; `database/run_all.sql` runs the entire suite in one command.
4. **Visualization & Reporting Layer (Power BI):**
   - `powerbi/Personal_Expense_Tracker.pbix` connects `budget_targets[budget_month]` to `cleaned_transactions[year_month]` (`1:*` single direction), with 8 DAX measures (`powerbi/dax_measures.dax`) and custom theme (`powerbi/theme.json`).

---

## 5. Frontend Design & Implementation

The web dashboard adheres to a clean financial UI palette: crisp white cards (`#FFFFFF`) on a soft slate canvas (`#F8FAFC`), dark navy typography (`#0F172A`), and green financial accents (`#16A34A`).

Key implemented modules:
- **KPI Strip:** Displays Total Income, Total Expenses, Total Savings (with Savings Rate % badge), and an interactive Monthly Budget card with inline limit editing and validation feedback.
- **Budget Alert Banner:** Dynamically evaluates active-month spending against the configured monthly budget, switching between `Within Budget` (green), `Approaching Limit >= 80%` (amber), and `Budget Exceeded > 100%` (red).
- **Zero-Dependency Canvas Charts (`js/charts.js`):**
  - *Monthly Spending vs. Budget Bar Chart:* Renders monthly expense bars color-coded green (within budget) or red (over budget), overlaid with a dashed budget threshold line, crisp pill-backed budget label (preventing bar overlap), and XSS-safe DOM hover tooltips.
  - *Category-Wise Expense Donut Chart:* Displays category proportions, total expense center readout, color-coded legend percentages, and slice hover tooltips.
- **Transaction Management, Import/Export & Undo:** Supports period selection, type filtering, category filtering, description search, single-click delete with non-blocking Undo toast, RFC-4180 CSV import with client-side deduplication/imputation, CSV export, reset to sample data, and clear all (with Undo).

---

## 6. Python Data Cleaning & Analysis Methodology

### 6.1 Data Cleaning (`data_cleaning.py`)
The raw input (`data/raw_transactions.csv`) intentionally includes real-world data quality issues across `63` rows:
- **Invalid/Missing Numeric Values:** `1` corrupted row (`TX-9999`) with missing amount is detected and dropped via currency-aware `_parse_amount_series()` and positive-amount validation.
- **Missing Category Imputation:** `1` row (`TX-1009`, `"Pharmacy & Dental Checkup"`) with an empty category is automatically mapped to `"Healthcare"` using keyword matching (`KEYWORD_CATEGORY_RULES`).
- **Text Normalization:** Whitespace and casing inconsistencies (e.g., `"  food & dining  "` / `"expense"`) are standardized to `"Food & Dining"` and `"Expense"`.
- **Duplicate Removal & Safe ID Handling:** `2` duplicate rows (`TX-1004` and `TX-1022`) are eliminated cleanly; any rows missing `transaction_id` receive deterministic auto-IDs (`TX-AUTO-0001`, etc.) without breaking ID-based deduplication on other rows.

### 6.2 Analytical Aggregations & Outlier Audit (`expense_analysis.py`)
From the `60` cleaned rows (`DEFAULT_MONTHLY_BUDGET = 35000.0`), Pandas computes:
- **Monthly Summary (`monthly_summary.csv`):** Total income, total expenses, net savings, savings rate %, budget variance, budget status (`Within Budget` / `Exceeded`), and month-over-month expense change.
- **Category Summary (`category_summary.csv`):** Transaction count, total spend, mean transaction size, and % share per category.
- **Monthly Category Breakdown (`monthly_category_breakdown.csv`):** Granular month-by-category pivot source.
- **Outlier Audit (`docs/data_quality_report.md`):** Tukey 1.5x IQR analysis on expenses ($Q1 = ₹2,175$, $Q3 = ₹5,575$, upper cutoff $= ₹10,675$) identifies the 6 monthly `Housing & Rent` entries (₹12,000 each) as statistical upper-tail values and retains them as legitimate fixed living expenses.

---

## 7. Oracle Database & PL/SQL Design

### 7.1 Schema & View (`database/schema.sql`)
- **`BUDGET`**: Primary key `BUDGET_ID`, unique `BUDGET_MONTH` (`CHAR(7)` validated via `REGEXP_LIKE`), and positive `BUDGET_LIMIT`.
- **`EXPENSES`**: Primary key `TRANSACTION_ID`, foreign key `BUDGET_MONTH` referencing `BUDGET(BUDGET_MONTH)`, `TRANSACTION_TYPE` restricted to `('Income', 'Expense')`, and positive `AMOUNT`.
- **`V_MONTHLY_BUDGET_SUMMARY`**: Reporting view aggregating monthly income, expenses, savings, budget variance, utilization %, and 3-tier status (`EXCEEDED`, `NEAR LIMIT`, `WITHIN BUDGET`).
- Indexes on `(BUDGET_MONTH, TRANSACTION_TYPE)`, `CATEGORY`, and `TX_DATE` optimize analytical queries.

### 7.2 Sample Data & Analytical Queries (`database/sample_data.sql`, `database/queries.sql`)
- `sample_data.sql` sets `SET DEFINE OFF;` at the top so Oracle SQL Developer / SQL*Plus never prompts on `&` characters in categories (`Housing & Rent`, `Food & Dining`, `Utilities & Bills`).
- `queries.sql` covers 6 analytical queries: Total Income, Total Expenses, Total Savings & Rate %, Category-Wise Expenses with `SUM(SUM(AMOUNT)) OVER ()` and `NULLIF` safety, Monthly Budget Status with utilization %, and Month-over-Month Expense Trend using `LAG()`.

### 7.3 PL/SQL Budget Check (`database/budget_check.sql`)
The stored procedure `check_monthly_budget(p_month IN VARCHAR2)` trims the input month, validates positive `BUDGET_LIMIT`, computes utilization percentage, and prints an audit report via `DBMS_OUTPUT.PUT_LINE`, raising `WARNING` whenever expenses exceed `BUDGET_LIMIT` and handling `NO_DATA_FOUND`.

---

## 8. Power BI Dashboard Design

The completed report [`powerbi/Personal_Expense_Tracker.pbix`](../powerbi/Personal_Expense_Tracker.pbix) is built directly from the cleaned CSV tables and verified in Power BI Desktop:
- **Data Model:** `1:*` single-direction relationship from `budget_targets[budget_month]` to `cleaned_transactions[year_month]`, with chronological month sorting (`month_name` sorted by `year_month` / `budget_month`).
- **8 Reusable DAX Measures (`powerbi/dax_measures.dax`):** `Total Income`, `Total Expenses`, `Total Savings`, `Savings Rate %`, `Monthly Budget`, `Budget Variance`, `Budget Utilization %`, and `Budget Status`.
- **12 Visuals (1920 × 1080 canvas with `powerbi/theme.json`):** Header textbox, Month & Category dropdown slicers, 5 KPI cards (`Total Income`, `Total Expenses`, `Total Savings`, `Savings Rate %`, `Monthly Budget`), Monthly Income vs. Expenses clustered column chart, Monthly Expenses vs. Budget line chart, Category-Wise Expenses donut chart, and Category & Cashflow Summary table.

---

## 9. Empirical Results & Insights

Analysis of the canonical 6-month dataset (`2026-06` to `2026-11`, Monthly Budget = ₹35,000.00):

| Month | Income (₹) | Expenses (₹) | Savings (₹) | Savings Rate | Budget Variance (₹) | Status |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| Jun 2026 | 52,500.00 | 31,500.00 | 21,000.00 | 40.00% | +3,500.00 | Within Budget |
| Jul 2026 | 48,200.00 | 33,050.00 | 15,150.00 | 31.43% | +1,950.00 | Within Budget |
| Aug 2026 | 54,500.00 | 36,450.00 | 18,050.00 | 33.12% | -1,450.00 | Exceeded |
| Sep 2026 | 50,500.00 | 29,600.00 | 20,900.00 | 41.39% | +5,400.00 | Within Budget |
| Oct 2026 | 59,000.00 | 36,200.00 | 22,800.00 | 38.64% | -1,200.00 | Exceeded |
| Nov 2026 | 56,500.00 | 37,700.00 | 18,800.00 | 33.27% | -2,700.00 | Exceeded |
| **Total** | **321,200.00** | **204,500.00** | **116,700.00** | **36.33%** | — | **3 Months Over** |

### Category Breakdown Highlights
- **Housing & Rent:** ₹72,000.00 (`35.21%`) — largest fixed cost.
- **Food & Dining:** ₹35,300.00 (`17.26%`) — largest variable cost.
- **Shopping:** ₹28,400.00 (`13.89%`) — key discretionary driver behind budget overruns in August, October, and November.
- **Utilities & Bills:** ₹19,550.00 (`9.56%`).
- **Education:** ₹15,000.00 (`7.33%`).
- **Transportation:** ₹14,900.00 (`7.29%`).
- **Entertainment:** ₹12,000.00 (`5.87%`).
- **Healthcare:** ₹7,350.00 (`3.59%`).

---

## 10. Testing & Verification Summary

1. **Automated Test Suite (`tests/test_project.py`):** Verified all 7 `unittest` test cases covering missing columns, empty CSVs, currency parsing, missing ID generation, zero-income edge cases, full pipeline outputs, cross-layer row-by-row parity (`JS == CSV == SQL`, 60/60 rows), SQLite analytical query equivalence, `SET DEFINE OFF;` presence across all SQL scripts, and `.pbix` archive integrity (`12` visuals + `DataModel` + `theme.json`).
2. **Frontend Interactive Browser QA:** Verified live web app rendering, initial KPI totals, adding/deleting transactions with Undo toast, RFC-4180 CSV import/export, budget updates, period/category/search filters, `localStorage` persistence, and zero console/page errors.
3. **Oracle SQL & PL/SQL Verification:** Relational schema, `INSERT` rows, and analytical query results were verified via `sqlite3` equivalence against Python outputs; Oracle PL/SQL syntax (`budget_check.sql`) and `SET DEFINE OFF;` compatibility were checked statically (live Oracle execution requires an Oracle instance via `database/run_all.sql`).

---

## 11. Conclusion & Future Scope

The **Personal Expense Tracker and Budget Dashboard** delivers a verified, cohesive Data Analyst portfolio project uniting frontend engineering, Pandas ETL, Oracle database design, automated testing, and Power BI analytics. Future enhancements include connecting the frontend to an Oracle-backed REST API, automated bank/UPI statement ingestion, and time-series expense forecasting.

---

## 12. 60-Second Viva / Demo Presentation Script

- **[0:00–0:15] Problem & Architecture:** *"This is my end-to-end Personal Expense Tracker and Budget Dashboard built across four synchronized layers: a browser dashboard for real-time tracking, a Python/Pandas ETL pipeline, an Oracle SQL & PL/SQL database layer, and a Power BI Desktop report."*
- **[0:15–0:30] Data Cleaning & Consistency:** *"Starting from 63 raw rows in `raw_transactions.csv`, Python drops 1 corrupted record, imputes 1 missing category via description keywords, removes 2 duplicates, and audits outliers using Tukey's 1.5x IQR method—producing 60 clean rows verified across JavaScript, CSV, Oracle SQL, and Power BI with automated `unittest` checks."*
- **[0:30–0:48] Key Findings:** *"Across June to November 2026, total income is ₹3,21,200, expenses are ₹2,04,500, and net savings are ₹1,16,700—a 36.33% savings rate. Housing & Rent accounts for 35.21% of spending, while discretionary Shopping surges pushed August, October, and November over the ₹35,000 monthly budget."*
- **[0:48–1:00] SQL & BI Execution:** *"In Oracle, `V_MONTHLY_BUDGET_SUMMARY`, analytic `LAG()` queries, and the PL/SQL `check_monthly_budget` procedure automate threshold alerts, while Power BI brings all 8 DAX measures together interactively."*

# Final Submission Checklist

**Project:** Personal Expense Tracker and Budget Dashboard  
**Student Name:** Rohit Kumar Gupta  
**Roll Number:** `2500320100942`  
**Admission Number:** `2025B01010675`  
**Email:** `rohit.25b01010675@abes.ac.in`  
**GitHub Repository:** `https://github.com/ROhitg-upta/Personal_Expense_Tracker.git`  
**Branch:** `main`  

---

## 1. Deliverable Inventory Check

### Frontend (`index.html`, `css/`, `js/`)
- [x] `index.html` — Responsive dashboard layout with 4 KPI cards, Budget Alert banner, Add Transaction form, charts, status toast with Undo, Import/Export CSV, and Transaction History table.
- [x] `css/styles.css` — Clean white background, dark navy typography, green accents, toast styling, and responsive breakpoints.
- [x] `js/sample-data.js` — Canonical 60-transaction dataset (`2026-06` to `2026-11`) and `₹35,000.00` monthly budget default.
- [x] `js/charts.js` — HTML5 Canvas **Monthly Spending vs. Budget** bar chart (with crisp pill budget label) and **Category-Wise Expenses** donut chart with XSS-safe DOM hover tooltips.
- [x] `js/app.js` — `localStorage` persistence, local-timezone date handling, add/delete transactions with Undo, RFC-4180 CSV import & export, budget editing with validation feedback, period/type/category/search filters, reset sample data, and clear all with Undo.

### Python Data Analysis (`data_cleaning.py`, `expense_analysis.py`, `requirements.txt`, `data/`)
- [x] `requirements.txt` — `pandas>=2.0.0`
- [x] `data/raw_transactions.csv` — `63` raw rows including missing amount, missing category, unnormalized casing/whitespace, and `2` duplicates.
- [x] `data_cleaning.py` — Defensive cleaning, column validation, currency formatting removal, fallback ID generation, imputation, and deduplication pipeline (`63` raw -> `60` cleaned rows).
- [x] `expense_analysis.py` — Monthly & category aggregations, Tukey 1.5x IQR outlier audit, Power BI CSV export generator, and markdown report generator (`docs/data_quality_report.md`).

### Oracle SQL & PL/SQL (`database/`)
- [x] `database/schema.sql` — `BUDGET` and `EXPENSES` tables, PK/FK/CHECK constraints, indexes, and `V_MONTHLY_BUDGET_SUMMARY` reporting view.
- [x] `database/sample_data.sql` — `SET DEFINE OFF;` enabled; `6` `BUDGET` rows and `60` `EXPENSES` rows.
- [x] `database/queries.sql` — 6 commented queries for Total Income, Total Expenses, Total Savings, Category-Wise Expenses (`OVER()` + `NULLIF`), Monthly Budget Status, and Month-over-Month Trend (`LAG()`).
- [x] `database/budget_check.sql` — PL/SQL stored procedure `check_monthly_budget(p_month)` with `TRIM`, positive budget guard, `DBMS_OUTPUT` warning alerts, and loop execution block.
- [x] `database/run_all.sql` — Single-step SQL Developer (F5) / SQL*Plus execution script.

### Power BI Resources (`powerbi/`)
- [x] `powerbi/Personal_Expense_Tracker.pbix` — Completed 1-page Power BI Desktop report (12 visuals, 8 formatted DAX measures, `budget_month` -> `year_month` relationship, `theme.json` applied, saved and reopen-verified).
- [x] `powerbi/cleaned_transactions.csv` (`60` rows)
- [x] `powerbi/budget_targets.csv` (`6` rows)
- [x] `powerbi/monthly_summary.csv` (`6` rows)
- [x] `powerbi/category_summary.csv` (`8` categories)
- [x] `powerbi/monthly_category_breakdown.csv`
- [x] `powerbi/dax_measures.dax` — 8 measures (`Total Income`, `Total Expenses`, `Total Savings`, `Savings Rate %`, `Monthly Budget`, `Budget Variance`, `Budget Utilization %`, `Budget Status`).
- [x] `powerbi/theme.json` — Clean white, dark navy, and green Power BI theme.
- [x] `powerbi/powerbi_dashboard_guide.md` — Synced Power BI Desktop build & model guide.

### Automated Tests, Documentation & Screenshots (`tests/`, `README.md`, `docs/`)
- [x] `tests/test_project.py` — Automated 7-test `unittest` suite covering Python ETL, zero-income/single-row edge cases, cross-layer `60/60` consistency, SQLite equivalence, `SET DEFINE OFF;` check, and `.pbix` structure.
- [x] `README.md` — Complete project overview, architecture, methodology, setup, results, screenshots, and future scope.
- [x] `docs/project_report.md` — Formal college submission report including 60-second presentation script.
- [x] `docs/data_quality_report.md` — Auto-generated cleaning & Tukey IQR outlier audit report.
- [x] `docs/screenshots/dashboard_overview.png` — Verified desktop overview capture.
- [x] `docs/screenshots/dashboard_transactions.png` — Verified Transaction History table capture.
- [x] `docs/screenshots/powerbi_dashboard.png` — Power BI Desktop dashboard capture.

---

## 2. Verified QA & Testing Summary

| Test Area | Method | Observed Result |
| :--- | :--- | :--- |
| **Automated Test Suite** | `python -m unittest discover -s tests -v` | **PASS** — `7/7` tests passed (ETL edge cases, `JS == CSV == SQL` `60/60` parity, SQLite analytical query equivalence, SQL `SET DEFINE OFF;` check, `.pbix` archive check). |
| **Python ETL Execution** | `python expense_analysis.py` | **PASS** — `63` raw rows cleaned to `60` rows (`1` invalid dropped, `2` duplicates removed, `1` category imputed); exported all 5 Power BI CSVs and `docs/data_quality_report.md`. |
| **Frontend Live Browser QA** | Interactive browser test via local HTTP server | **PASS** — `0` console/page errors; verified KPIs (`₹3,21,200.00` income, `₹2,04,500.00` expenses, `₹1,16,700.00` savings, `₹35,000.00` budget), add/delete + Undo, CSV import/export, budget edit, filters, and clean Canvas chart rendering. |
| **Power BI Desktop Report** | Reopened `powerbi/Personal_Expense_Tracker.pbix` | **PASS** — 12 visuals and 8 formatted DAX measures render matching totals (`₹3,21,200.00`, `₹2,04,500.00`, `₹1,16,700.00`, `36.33%`, `₹35,000.00`). |

---

## 3. Manual Execution Note (Oracle Database)

Because an Oracle Database server instance is not installed locally in this Windows environment, live Oracle execution is pending until run in Oracle SQL Developer / SQL*Plus / [Oracle Live SQL](https://livesql.oracle.com/). All schema, insert, and query logic has been verified via automated `sqlite3` equivalence and static PL/SQL review (`SET DEFINE OFF;` added for `&` categories).

To execute on Oracle:
```sql
SET DEFINE OFF;
SET SERVEROUTPUT ON;
@database/run_all.sql
```
Confirm `budget_check.sql` outputs `WARNING: Budget limit EXCEEDED` for `2026-08`, `2026-10`, and `2026-11`, and `STATUS OK` / `CAUTION` for `2026-06`, `2026-07`, and `2026-09`.

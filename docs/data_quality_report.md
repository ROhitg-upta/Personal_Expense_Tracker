# Data Quality & Verification Report

Generated automatically by `expense_analysis.py`.

## 1. Cleaning & Validation Audit

| Metric | Value |
| :--- | ---: |
| Raw Input Rows | 63 |
| Invalid / Missing Rows Dropped | 1 |
| Duplicate Rows Removed | 2 |
| Missing Categories Imputed | 1 |
| Auto-Generated IDs | 0 |
| Final Clean Rows | 60 |

## 2. Statistical Outlier Audit (Tukey 1.5x IQR on Expenses)

- **Q1 (25th Percentile):** INR 2,175.00
- **Q3 (75th Percentile):** INR 5,575.00
- **IQR:** INR 3,400.00
- **Upper Outlier Cutoff (`Q3 + 1.5 * IQR`):** INR 10,675.00
- **Flagged Expense Records:** 6 ({'Housing & Rent': 6})
- **Treatment Policy:** Flagged entries correspond to recurring monthly `Housing & Rent` (INR 12,000.00/month), which are legitimate fixed living costs and are retained to preserve true budget utilization.

## 3. Verified Headline KPIs

- **Total Income:** INR 321,200.00
- **Total Expenses:** INR 204,500.00
- **Total Savings:** INR 116,700.00 (36.33%)
- **Monthly Budget Limit:** INR 35,000.00
- **Over-Budget Months:** 2026-08, 2026-10, 2026-11

## 4. Monthly Summary

| year_month | month_name | total_income | total_expenses | total_savings | savings_rate_pct | monthly_budget | budget_variance | budget_status | mom_expense_change |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-06 | Jun 2026 | 52500.0 | 31500.0 | 21000.0 | 40.0 | 35000.0 | 3500.0 | Within Budget | 0.0 |
| 2026-07 | Jul 2026 | 48200.0 | 33050.0 | 15150.0 | 31.43 | 35000.0 | 1950.0 | Within Budget | 1550.0 |
| 2026-08 | Aug 2026 | 54500.0 | 36450.0 | 18050.0 | 33.12 | 35000.0 | -1450.0 | Exceeded | 3400.0 |
| 2026-09 | Sep 2026 | 50500.0 | 29600.0 | 20900.0 | 41.39 | 35000.0 | 5400.0 | Within Budget | -6850.0 |
| 2026-10 | Oct 2026 | 59000.0 | 36200.0 | 22800.0 | 38.64 | 35000.0 | -1200.0 | Exceeded | 6600.0 |
| 2026-11 | Nov 2026 | 56500.0 | 37700.0 | 18800.0 | 33.27 | 35000.0 | -2700.0 | Exceeded | 1500.0 |

## 5. Category Breakdown

| category | transaction_count | total_amount | avg_amount | share_pct |
| --- | --- | --- | --- | --- |
| Housing & Rent | 6 | 72000.0 | 12000.0 | 35.21 |
| Food & Dining | 6 | 35300.0 | 5883.33 | 17.26 |
| Shopping | 6 | 28400.0 | 4733.33 | 13.89 |
| Utilities & Bills | 6 | 19550.0 | 3258.33 | 9.56 |
| Education | 6 | 15000.0 | 2500.0 | 7.33 |
| Transportation | 6 | 14900.0 | 2483.33 | 7.29 |
| Entertainment | 6 | 12000.0 | 2000.0 | 5.87 |
| Healthcare | 6 | 7350.0 | 1225.0 | 3.59 |

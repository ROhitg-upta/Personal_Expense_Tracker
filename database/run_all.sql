-- ============================================================================
-- File: run_all.sql
-- Project: Personal Expense Tracker and Budget Dashboard
-- Description: Master Oracle SQL Developer (F5) / SQL*Plus runner script.
--              Run from the repository root directory: @database/run_all.sql
-- ============================================================================

SET DEFINE OFF;
SET SERVEROUTPUT ON;
SET FEEDBACK ON;

PROMPT [1/4] Creating tables, indexes, and reporting view...
@database/schema.sql

PROMPT [2/4] Loading 6 budget months and 60 canonical transactions...
@database/sample_data.sql

PROMPT [3/4] Running analytical queries (KPIs, Categories, Monthly & MoM)...
@database/queries.sql

PROMPT [4/4] Creating and running PL/SQL budget audit procedure...
@database/budget_check.sql

PROMPT All Oracle SQL & PL/SQL scripts completed.

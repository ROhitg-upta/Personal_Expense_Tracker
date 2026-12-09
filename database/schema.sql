-- ============================================================================
-- File: schema.sql
-- Project: Personal Expense Tracker and Budget Dashboard
-- Description: Oracle Database schema defining BUDGET and EXPENSES tables,
--              primary keys, check constraints, foreign key relationship,
--              performance indexes, and V_MONTHLY_BUDGET_SUMMARY view.
-- Compatible with: Oracle Database 11g / 12c / 19c / 21c / 23c & Live SQL
-- ============================================================================

SET DEFINE OFF;

-- Drop existing objects safely if re-running setup
BEGIN
    EXECUTE IMMEDIATE 'DROP VIEW V_MONTHLY_BUDGET_SUMMARY';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN
            RAISE;
        END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE EXPENSES CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN
            RAISE;
        END IF;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE BUDGET CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE != -942 THEN
            RAISE;
        END IF;
END;
/

-- ----------------------------------------------------------------------------
-- Table: BUDGET
-- Stores monthly spending limits (YYYY-MM format) to enforce budget checks.
-- ----------------------------------------------------------------------------
CREATE TABLE BUDGET (
    BUDGET_ID     NUMBER(10)     NOT NULL,
    BUDGET_MONTH  CHAR(7)        NOT NULL,
    BUDGET_LIMIT  NUMBER(12, 2)  NOT NULL,
    CREATED_AT    DATE           DEFAULT SYSDATE NOT NULL,
    CONSTRAINT PK_BUDGET PRIMARY KEY (BUDGET_ID),
    CONSTRAINT UQ_BUDGET_MONTH UNIQUE (BUDGET_MONTH),
    CONSTRAINT CHK_BUDGET_MONTH_FMT CHECK (REGEXP_LIKE(BUDGET_MONTH, '^[0-9]{4}-(0[1-9]|1[0-2])$')),
    CONSTRAINT CHK_BUDGET_LIMIT_POS CHECK (BUDGET_LIMIT > 0)
);

-- ----------------------------------------------------------------------------
-- Table: EXPENSES
-- Stores all personal financial transactions (Income and Expense entries).
-- Links each transaction month to BUDGET via BUDGET_MONTH.
-- ----------------------------------------------------------------------------
CREATE TABLE EXPENSES (
    TRANSACTION_ID    VARCHAR2(20)   NOT NULL,
    TX_DATE           DATE           NOT NULL,
    BUDGET_MONTH      CHAR(7)        NOT NULL,
    TRANSACTION_TYPE  VARCHAR2(10)   NOT NULL,
    CATEGORY          VARCHAR2(50)   NOT NULL,
    DESCRIPTION       VARCHAR2(200)  NOT NULL,
    AMOUNT            NUMBER(12, 2)  NOT NULL,
    CREATED_AT        DATE           DEFAULT SYSDATE NOT NULL,
    CONSTRAINT PK_EXPENSES PRIMARY KEY (TRANSACTION_ID),
    CONSTRAINT FK_EXPENSES_BUDGET FOREIGN KEY (BUDGET_MONTH) REFERENCES BUDGET (BUDGET_MONTH),
    CONSTRAINT CHK_TX_TYPE CHECK (TRANSACTION_TYPE IN ('Income', 'Expense')),
    CONSTRAINT CHK_AMOUNT_POS CHECK (AMOUNT > 0)
);

-- Indexes to optimize monthly and category-based analytical queries
CREATE INDEX IDX_EXPENSES_MONTH_TYPE ON EXPENSES (BUDGET_MONTH, TRANSACTION_TYPE);
CREATE INDEX IDX_EXPENSES_CATEGORY ON EXPENSES (CATEGORY);
CREATE INDEX IDX_EXPENSES_TX_DATE ON EXPENSES (TX_DATE);

-- ----------------------------------------------------------------------------
-- View: V_MONTHLY_BUDGET_SUMMARY
-- Unified monthly financial summary joining BUDGET and EXPENSES for BI/SQL.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW V_MONTHLY_BUDGET_SUMMARY AS
SELECT
    b.BUDGET_MONTH,
    NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Income' THEN e.AMOUNT ELSE 0 END), 0) AS MONTHLY_INCOME,
    NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0) AS MONTHLY_EXPENSES,
    NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Income' THEN e.AMOUNT ELSE -e.AMOUNT END), 0) AS MONTHLY_SAVINGS,
    b.BUDGET_LIMIT,
    (b.BUDGET_LIMIT - NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0)) AS BUDGET_VARIANCE,
    ROUND(
        (NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0) / b.BUDGET_LIMIT) * 100,
        2
    ) AS BUDGET_UTILIZATION_PCT,
    CASE
        WHEN NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0) > b.BUDGET_LIMIT
            THEN 'EXCEEDED'
        WHEN (NVL(SUM(CASE WHEN e.TRANSACTION_TYPE = 'Expense' THEN e.AMOUNT ELSE 0 END), 0) / b.BUDGET_LIMIT) >= 0.80
            THEN 'NEAR LIMIT'
        ELSE 'WITHIN BUDGET'
    END AS BUDGET_STATUS
FROM BUDGET b
LEFT JOIN EXPENSES e
    ON b.BUDGET_MONTH = e.BUDGET_MONTH
GROUP BY b.BUDGET_MONTH, b.BUDGET_LIMIT;

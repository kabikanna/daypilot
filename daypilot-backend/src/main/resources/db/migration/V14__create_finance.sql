CREATE TABLE IF NOT EXISTS bank_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_name VARCHAR(200) NOT NULL,
    account_type VARCHAR(20) NOT NULL DEFAULT 'SAVINGS',
    last_four_digits VARCHAR(4),
    balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS credit_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    card_name VARCHAR(200) NOT NULL,
    last_four_digits VARCHAR(4),
    credit_limit NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    current_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    statement_day INT,
    due_day INT,
    minimum_due NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    loan_type VARCHAR(20) NOT NULL DEFAULT 'PERSONAL',
    lender_name VARCHAR(200) NOT NULL,
    principal_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    outstanding_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    interest_rate NUMERIC(5,2),
    emi_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    emi_day INT,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS salary_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL UNIQUE,
    employer_name VARCHAR(200),
    gross_salary NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    basic_salary NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    hra NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    da NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    special_allowance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    pf_deduction NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    income_tax_tds NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    professional_tax NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    other_deductions NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    net_salary NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    credit_day INT NOT NULL DEFAULT 1,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS finance_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    type VARCHAR(10) NOT NULL,
    category VARCHAR(60) NOT NULL,
    amount NUMERIC(15,2) NOT NULL,
    transaction_date DATE NOT NULL,
    description VARCHAR(500),
    payment_method VARCHAR(20) NOT NULL DEFAULT 'UPI',
    bank_account_id UUID REFERENCES bank_accounts(id) ON DELETE SET NULL,
    credit_card_id UUID REFERENCES credit_cards(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_user ON bank_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_cards_user ON credit_cards(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_user ON loans(user_id);
CREATE INDEX IF NOT EXISTS idx_salary_profiles_user ON salary_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_finance_txn_user_date ON finance_transactions(user_id, transaction_date DESC);

CREATE TABLE debt_slices (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL,
    label         VARCHAR(255) NOT NULL,
    person_name   VARCHAR(255),
    type          VARCHAR(10) NOT NULL DEFAULT 'BORROWED',
    total_amount  DECIMAL(15,2) NOT NULL,
    notes         TEXT,
    created_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    is_settled    BOOLEAN NOT NULL DEFAULT false,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE TABLE debt_payments (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_slice_id  UUID NOT NULL REFERENCES debt_slices(id) ON DELETE CASCADE,
    amount         DECIMAL(15,2) NOT NULL,
    payment_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    notes          TEXT,
    created_at     TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE INDEX idx_debt_slices_user_id  ON debt_slices(user_id);
CREATE INDEX idx_debt_payments_slice  ON debt_payments(debt_slice_id);

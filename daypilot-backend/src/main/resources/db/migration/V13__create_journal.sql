CREATE TABLE journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    entry_date DATE NOT NULL,
    mood INT NOT NULL CHECK (mood BETWEEN 1 AND 5),
    content VARCHAR(1000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, entry_date)
);

CREATE INDEX idx_journal_entries_user_date ON journal_entries(user_id, entry_date DESC);

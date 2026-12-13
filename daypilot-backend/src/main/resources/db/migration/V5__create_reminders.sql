CREATE TABLE IF NOT EXISTS reminders (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          VARCHAR(255) NOT NULL,
    title            VARCHAR(500) NOT NULL,
    description      TEXT,
    remind_at        TIMESTAMPTZ  NOT NULL,
    status           VARCHAR(20)  NOT NULL DEFAULT 'PENDING'
                         CHECK (status IN ('PENDING','SENT','SNOOZED','DISMISSED')),
    is_recurring     BOOLEAN      NOT NULL DEFAULT FALSE,
    recurrence_rule  VARCHAR(255),
    task_id          UUID,
    snoozed_until    TIMESTAMPTZ,
    dismissed_at     TIMESTAMPTZ,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminders_user_id    ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_remind_at  ON reminders(remind_at);
CREATE INDEX IF NOT EXISTS idx_reminders_status     ON reminders(status);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS reminders_user_policy ON reminders;
CREATE POLICY reminders_user_policy ON reminders
    USING (user_id = current_setting('app.current_user_id', true));

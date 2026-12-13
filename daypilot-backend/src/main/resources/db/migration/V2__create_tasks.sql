CREATE TABLE IF NOT EXISTS tasks (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        VARCHAR(255) NOT NULL,
    title          VARCHAR(500) NOT NULL,
    description    TEXT,
    priority       VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM'
                       CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    category       VARCHAR(100),
    scheduled_date DATE,
    due_date       DATE,
    status         VARCHAR(20)  NOT NULL DEFAULT 'PENDING'
                       CHECK (status IN ('PENDING', 'COMPLETED', 'ARCHIVED')),
    carry_forward  BOOLEAN      NOT NULL DEFAULT TRUE,
    completed_at   TIMESTAMPTZ,
    archived_at    TIMESTAMPTZ,
    source         VARCHAR(50),
    source_ref     VARCHAR(500),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id        ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_scheduled_date ON tasks(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status         ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date       ON tasks(due_date) WHERE due_date IS NOT NULL;

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tasks_user_policy ON tasks;
CREATE POLICY tasks_user_policy ON tasks
    USING (user_id = current_setting('app.current_user_id', true));

COMMENT ON COLUMN tasks.carry_forward IS 'If true, task appears on every day after scheduled_date until completed';

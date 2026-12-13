CREATE TABLE IF NOT EXISTS habits (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          VARCHAR(255) NOT NULL,
    title            VARCHAR(500) NOT NULL,
    description      TEXT,
    icon             VARCHAR(100),
    color            VARCHAR(50),
    frequency_type   VARCHAR(20)  NOT NULL DEFAULT 'DAILY'
                         CHECK (frequency_type IN ('DAILY','WEEKDAYS','WEEKENDS','CUSTOM','WEEKLY')),
    recurrence_rule  JSONB,
    is_active        BOOLEAN      NOT NULL DEFAULT TRUE,
    is_paused        BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS habit_completions (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id        UUID         NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    user_id         VARCHAR(255) NOT NULL,
    completion_date DATE         NOT NULL,
    notes           TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (habit_id, completion_date)
);

CREATE INDEX IF NOT EXISTS idx_habits_user_id              ON habits(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_completions_habit_id  ON habit_completions(habit_id);
CREATE INDEX IF NOT EXISTS idx_habit_completions_user_id   ON habit_completions(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_completions_date      ON habit_completions(completion_date);

ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS habits_user_policy ON habits;
CREATE POLICY habits_user_policy ON habits
    USING (user_id = current_setting('app.current_user_id', true));

ALTER TABLE habit_completions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS habit_completions_user_policy ON habit_completions;
CREATE POLICY habit_completions_user_policy ON habit_completions
    USING (user_id = current_setting('app.current_user_id', true));

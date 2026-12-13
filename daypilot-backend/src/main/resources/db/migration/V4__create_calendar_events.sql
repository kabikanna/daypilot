CREATE TABLE IF NOT EXISTS calendar_events (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     VARCHAR(255) NOT NULL,
    title       VARCHAR(500) NOT NULL,
    description TEXT,
    start_time  TIMESTAMPTZ  NOT NULL,
    end_time    TIMESTAMPTZ,
    all_day     BOOLEAN      NOT NULL DEFAULT FALSE,
    event_type  VARCHAR(50)  NOT NULL DEFAULT 'EVENT'
                    CHECK (event_type IN ('EVENT','EXAM','DEADLINE','REMINDER')),
    color       VARCHAR(50),
    location    VARCHAR(500),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calendar_events_user_id ON calendar_events(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start   ON calendar_events(start_time);

ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS calendar_events_user_policy ON calendar_events;
CREATE POLICY calendar_events_user_policy ON calendar_events
    USING (user_id = current_setting('app.current_user_id', true));

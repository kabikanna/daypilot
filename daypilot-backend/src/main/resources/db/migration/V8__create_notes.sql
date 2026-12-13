CREATE TABLE IF NOT EXISTS notes (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    VARCHAR(255) NOT NULL,
    title      VARCHAR(500) NOT NULL,
    content    TEXT,
    color      VARCHAR(100),
    is_pinned  BOOLEAN      NOT NULL DEFAULT FALSE,
    tag        VARCHAR(100),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_user_id  ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_pinned   ON notes(user_id, is_pinned);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS notes_user_policy ON notes;
CREATE POLICY notes_user_policy ON notes
    USING (user_id = current_setting('app.current_user_id', true));

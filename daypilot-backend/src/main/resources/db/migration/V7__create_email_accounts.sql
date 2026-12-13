CREATE TABLE IF NOT EXISTS email_accounts (
    id                   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              VARCHAR(255) NOT NULL,
    display_name         VARCHAR(255),
    email_address        VARCHAR(255) NOT NULL,
    provider             VARCHAR(50)  NOT NULL DEFAULT 'IMAP'
                             CHECK (provider IN ('GMAIL','OUTLOOK','YAHOO','IMAP')),
    imap_host            VARCHAR(255),
    imap_port            INTEGER      NOT NULL DEFAULT 993,
    imap_ssl             BOOLEAN      NOT NULL DEFAULT TRUE,
    username_encrypted   TEXT,
    password_encrypted   TEXT,
    is_active            BOOLEAN      NOT NULL DEFAULT TRUE,
    last_fetched_at      TIMESTAMPTZ,
    last_uid             BIGINT       NOT NULL DEFAULT 0,
    fetch_error          TEXT,
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, email_address)
);

CREATE TABLE IF NOT EXISTS email_items (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      VARCHAR(255) NOT NULL,
    account_id   UUID         NOT NULL REFERENCES email_accounts(id) ON DELETE CASCADE,
    message_id   VARCHAR(500),
    subject      VARCHAR(1000),
    sender       VARCHAR(500),
    sender_name  VARCHAR(500),
    preview      TEXT,
    received_at  TIMESTAMPTZ,
    is_read      BOOLEAN      NOT NULL DEFAULT FALSE,
    needs_action BOOLEAN      NOT NULL DEFAULT FALSE,
    action_reason VARCHAR(500),
    category     VARCHAR(50)  NOT NULL DEFAULT 'INBOX'
                     CHECK (category IN ('INBOX','NEWSLETTER','NOTIFICATION','ACTION_REQUIRED','MEETING','INVOICE','OTHER')),
    is_archived  BOOLEAN      NOT NULL DEFAULT FALSE,
    task_created BOOLEAN      NOT NULL DEFAULT FALSE,
    task_id      UUID,
    fetched_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_accounts_user_id  ON email_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_email_items_user_id     ON email_items(user_id);
CREATE INDEX IF NOT EXISTS idx_email_items_account_id  ON email_items(account_id);
CREATE INDEX IF NOT EXISTS idx_email_items_needs_action ON email_items(needs_action) WHERE needs_action = true;
CREATE INDEX IF NOT EXISTS idx_email_items_message_id  ON email_items(message_id);

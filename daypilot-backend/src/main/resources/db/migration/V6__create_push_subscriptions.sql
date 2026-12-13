CREATE TABLE IF NOT EXISTS push_subscriptions (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     VARCHAR(255) NOT NULL,
    endpoint    TEXT         NOT NULL UNIQUE,
    p256dh_key  TEXT,
    auth_key    VARCHAR(500),
    user_agent  VARCHAR(500),
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions(user_id);

CREATE TABLE IF NOT EXISTS notification_logs (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          VARCHAR(255) NOT NULL,
    reminder_id      UUID,
    idempotency_key  VARCHAR(255) NOT NULL UNIQUE,
    title            VARCHAR(500),
    body             TEXT,
    status           VARCHAR(20)  NOT NULL DEFAULT 'SENT'
                         CHECK (status IN ('SENT','FAILED','SKIPPED')),
    error_message    TEXT,
    sent_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_logs_user_id      ON notification_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_idempotency  ON notification_logs(idempotency_key);

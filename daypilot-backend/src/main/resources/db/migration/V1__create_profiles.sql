CREATE TABLE IF NOT EXISTS profiles (
    id          VARCHAR(255) PRIMARY KEY,
    email       VARCHAR(255) NOT NULL,
    full_name   VARCHAR(255),
    avatar_url  TEXT,
    timezone    VARCHAR(100) NOT NULL DEFAULT 'UTC',
    theme       VARCHAR(50)  NOT NULL DEFAULT 'light',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

COMMENT ON TABLE profiles IS 'User profile data synced from Supabase Auth';

-- Migration 003: Add roster_applications table
-- Tracks baristas applying to join a shop's freelance roster

CREATE TABLE IF NOT EXISTS roster_applications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id     UUID NOT NULL REFERENCES coffee_shops(id) ON DELETE CASCADE,
    barista_id  UUID NOT NULL REFERENCES barista_profiles(id) ON DELETE CASCADE,
    status      VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending | approved | rejected
    message     TEXT,
    applied_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_roster_shop_barista UNIQUE (shop_id, barista_id)
);

CREATE INDEX IF NOT EXISTS idx_roster_applications_shop_id    ON roster_applications(shop_id);
CREATE INDEX IF NOT EXISTS idx_roster_applications_barista_id ON roster_applications(barista_id);

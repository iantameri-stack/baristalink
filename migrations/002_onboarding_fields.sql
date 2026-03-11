-- Migration 002: Add onboarding fields to barista_profiles and create work_experiences table
-- Date: 2026-03-11

BEGIN;

-- 1. Add new columns to barista_profiles
ALTER TABLE barista_profiles
    ADD COLUMN IF NOT EXISTS country VARCHAR(3) DEFAULT 'FI',
    ADD COLUMN IF NOT EXISTS region VARCHAR(100),
    ADD COLUMN IF NOT EXISTS work_authorized BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS date_of_birth DATE,
    ADD COLUMN IF NOT EXISTS cv_url VARCHAR(500);

-- 2. Create work_experiences table
CREATE TABLE IF NOT EXISTS work_experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    barista_id UUID NOT NULL REFERENCES barista_profiles(id) ON DELETE CASCADE,
    company VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    start_date DATE,
    end_date DATE,  -- NULL = current job
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_work_experiences_barista_id
    ON work_experiences(barista_id);

COMMIT;

-- BaristaLink Database Schema
-- Run: psql -U postgres -d baristalink -f schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20) NOT NULL CHECK (role IN ('barista', 'manager')),
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  phone         VARCHAR(20),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- BARISTA PROFILES
-- ─────────────────────────────────────────
CREATE TABLE barista_profiles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bio             TEXT,
  skills          TEXT[],          -- e.g. ['Latte Art', 'Cold Brew', 'Pour Over']
  years_exp       INTEGER DEFAULT 0,
  photo_url       VARCHAR(500),
  avg_rating      NUMERIC(3,2) DEFAULT 0,
  rating_count    INTEGER DEFAULT 0,
  is_available    BOOLEAN DEFAULT TRUE,
  hourly_rate     NUMERIC(6,2),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- BARISTA AVAILABILITY
-- ─────────────────────────────────────────
CREATE TABLE barista_availability (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  barista_id  UUID NOT NULL REFERENCES barista_profiles(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  UNIQUE(barista_id, date, start_time)
);

-- ─────────────────────────────────────────
-- COFFEE SHOPS
-- ─────────────────────────────────────────
CREATE TABLE coffee_shops (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         VARCHAR(255) NOT NULL,
  description  TEXT,
  address      VARCHAR(500) NOT NULL,
  city         VARCHAR(100) NOT NULL,
  state        VARCHAR(100),
  country      VARCHAR(100) DEFAULT 'US',
  zip          VARCHAR(20),
  latitude     NUMERIC(10,7) NOT NULL,
  longitude    NUMERIC(10,7) NOT NULL,
  photo_url    VARCHAR(500),
  website      VARCHAR(255),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- SHIFTS
-- ─────────────────────────────────────────
CREATE TABLE shifts (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id          UUID NOT NULL REFERENCES coffee_shops(id) ON DELETE CASCADE,
  title            VARCHAR(255) NOT NULL,
  description      TEXT,
  shift_date       DATE NOT NULL,
  start_time       TIME NOT NULL,
  end_time         TIME NOT NULL,
  hourly_pay       NUMERIC(6,2) NOT NULL,
  required_exp     INTEGER DEFAULT 0,   -- min years experience
  required_skills  TEXT[],
  spots            INTEGER DEFAULT 1,   -- number of baristas needed
  status           VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'filled', 'cancelled', 'completed')),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- APPLICATIONS
-- ─────────────────────────────────────────
CREATE TABLE applications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shift_id    UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  barista_id  UUID NOT NULL REFERENCES barista_profiles(id) ON DELETE CASCADE,
  status      VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
  message     TEXT,
  applied_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(shift_id, barista_id)
);

-- ─────────────────────────────────────────
-- RATINGS
-- ─────────────────────────────────────────
CREATE TABLE ratings (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shift_id       UUID NOT NULL REFERENCES shifts(id),
  barista_id     UUID NOT NULL REFERENCES barista_profiles(id),
  manager_id     UUID NOT NULL REFERENCES users(id),
  score          INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
  comment        TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(shift_id, barista_id)
);

-- ─────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(50) NOT NULL,  -- 'application_accepted', 'application_rejected', 'new_shift', 'rated'
  title       VARCHAR(255) NOT NULL,
  message     TEXT NOT NULL,
  is_read     BOOLEAN DEFAULT FALSE,
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
CREATE INDEX idx_shifts_shop_id ON shifts(shop_id);
CREATE INDEX idx_shifts_date ON shifts(shift_date);
CREATE INDEX idx_shifts_status ON shifts(status);
CREATE INDEX idx_applications_shift ON applications(shift_id);
CREATE INDEX idx_applications_barista ON applications(barista_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_coffee_shops_location ON coffee_shops(latitude, longitude);

-- ─────────────────────────────────────────
-- TRIGGER: auto-update avg_rating
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_barista_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE barista_profiles
  SET
    avg_rating   = (SELECT AVG(score) FROM ratings WHERE barista_id = NEW.barista_id),
    rating_count = (SELECT COUNT(*) FROM ratings WHERE barista_id = NEW.barista_id),
    updated_at   = NOW()
  WHERE id = NEW.barista_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_barista_rating
AFTER INSERT OR UPDATE ON ratings
FOR EACH ROW EXECUTE FUNCTION update_barista_rating();

-- ─────────────────────────────────────────
-- TRIGGER: auto updated_at
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated        BEFORE UPDATE ON users        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_barista_updated      BEFORE UPDATE ON barista_profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_shops_updated        BEFORE UPDATE ON coffee_shops  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_shifts_updated       BEFORE UPDATE ON shifts        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_applications_updated BEFORE UPDATE ON applications  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

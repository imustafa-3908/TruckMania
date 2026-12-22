BEGIN;

DROP TABLE IF EXISTS
  notifications,
  driver_enrollments,
  truck_maintenance_logs,
  truck_photos,
  shipment_assignments,
  shipments,
  trucks,
  companies,
  users
CASCADE;

CREATE TABLE companies (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company_type TEXT NOT NULL CHECK (company_type IN ('shipper', 'fleet')),
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL CHECK (
    role IN ('shipper', 'fleet_company', 'dispatcher', 'driver', 'trucks', 'admin')
  ),
  driver_mode TEXT CHECK (driver_mode IN ('fleet', 'independent')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE trucks (
  id BIGSERIAL PRIMARY KEY,
  owner_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  company_id BIGINT REFERENCES companies(id) ON DELETE CASCADE,
  assigned_driver_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  plate_number TEXT NOT NULL UNIQUE,
  make_model TEXT NOT NULL,
  capacity_tons NUMERIC(8,2),
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'assigned', 'in_transit', 'maintenance')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE truck_photos (
  id BIGSERIAL PRIMARY KEY,
  truck_id BIGINT NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE truck_maintenance_logs (
  id BIGSERIAL PRIMARY KEY,
  truck_id BIGINT NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL,
  notes TEXT,
  cost NUMERIC(10,2) DEFAULT 0,
  serviced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE shipments (
  id BIGSERIAL PRIMARY KEY,
  shipper_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'direct')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'accepted', 'declined', 'in_transit', 'delivered', 'cancelled')),
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  cargo_type TEXT NOT NULL,
  pickup_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE shipment_assignments (
  id BIGSERIAL PRIMARY KEY,
  shipment_id BIGINT NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
  truck_id BIGINT REFERENCES trucks(id) ON DELETE SET NULL,
  driver_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  decided_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('accepted', 'declined')),
  decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE driver_enrollments (
  id BIGSERIAL PRIMARY KEY,
  driver_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  choice TEXT NOT NULL CHECK (choice IN ('fleet_company', 'personal_truck')),
  target_company_id BIGINT REFERENCES companies(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined', 'enrolled')),
  reviewed_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  recipient_user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  recipient_role TEXT,
  category TEXT NOT NULL CHECK (category IN ('enrollment', 'shipment', 'alert', 'fleet')),
  title TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shipments_shipper ON shipments(shipper_id);
CREATE INDEX idx_shipments_public_open ON shipments(status) WHERE visibility = 'public';
CREATE INDEX idx_notifications_recipient ON notifications(recipient_user_id, is_read);
CREATE INDEX idx_notifications_admin ON notifications(recipient_role) WHERE recipient_role = 'admin';

COMMIT;

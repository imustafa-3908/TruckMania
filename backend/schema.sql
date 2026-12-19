CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM (
  'shipper', 'fleet_company', 'dispatcher', 'driver',
  'operations_manager', 'finance_officer', 'admin'
);

CREATE TYPE load_status AS ENUM (
  'Posted', 'Bidding', 'Awarded', 'Assigned',
  'Picked Up', 'In Transit', 'Delivered', 'Closed', 'Cancelled'
);

CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  company_type VARCHAR(30) CHECK (company_type IN ('shipper', 'fleet')),
  ntn_or_reg_no VARCHAR(60),
  verified BOOLEAN DEFAULT FALSE,
  rating NUMERIC(3,2) DEFAULT 0.00,
  credit_limit NUMERIC(12,2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'shipper',
  phone VARCHAR(30),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE trucks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  registration_no VARCHAR(50) UNIQUE NOT NULL,
  truck_type VARCHAR(50) NOT NULL,
  capacity_tons NUMERIC(6,2) NOT NULL,
  odometer_km NUMERIC(10,1) DEFAULT 0,
  insurance_expiry DATE NOT NULL,
  fitness_expiry DATE NOT NULL,
  permit_expiry DATE NOT NULL,
  status VARCHAR(30) DEFAULT 'Available'
    CHECK (status IN ('Available', 'Booked', 'In Transit', 'Maintenance')),
  next_service_km NUMERIC(10,1),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  full_name VARCHAR(120) NOT NULL,
  license_no VARCHAR(60) UNIQUE NOT NULL,
  license_class VARCHAR(20) NOT NULL,
  license_expiry DATE NOT NULL,
  experience_years INT DEFAULT 0,
  shift_status VARCHAR(30) DEFAULT 'Available'
    CHECK (shift_status IN ('Available', 'On Trip', 'Resting', 'Off Duty')),
  safety_score NUMERIC(4,1) DEFAULT 100.0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE loads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shipper_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id),
  origin VARCHAR(150) NOT NULL,
  destination VARCHAR(150) NOT NULL,
  cargo_type VARCHAR(80) NOT NULL,
  weight_tons NUMERIC(6,2) NOT NULL,
  dimensions VARCHAR(80),
  required_truck_type VARCHAR(50) NOT NULL,
  distance_km NUMERIC(8,1) DEFAULT 0,
  suggested_rate NUMERIC(12,2) DEFAULT 0,
  pickup_window_start TIMESTAMP,
  delivery_window_end TIMESTAMP,
  status load_status DEFAULT 'Posted',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bids (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  load_id UUID REFERENCES loads(id) ON DELETE CASCADE,
  fleet_company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  offered_rate NUMERIC(12,2) NOT NULL,
  est_pickup_at TIMESTAMP,
  notes TEXT,
  status VARCHAR(20) DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Accepted', 'Rejected')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE dispatches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  load_id UUID UNIQUE REFERENCES loads(id) ON DELETE CASCADE,
  truck_id UUID REFERENCES trucks(id),
  driver_id UUID REFERENCES drivers(id),
  dispatcher_id UUID REFERENCES users(id),
  agreed_rate NUMERIC(12,2) NOT NULL,
  pickup_proof_url TEXT,
  delivery_proof_url TEXT,
  delivery_recipient VARCHAR(120),
  delivered_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE trip_expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dispatch_id UUID REFERENCES dispatches(id) ON DELETE CASCADE,
  expense_type VARCHAR(30)
    CHECK (expense_type IN ('fuel', 'toll', 'parking', 'repair', 'detention', 'other')),
  amount NUMERIC(10,2) NOT NULL,
  fuel_liters NUMERIC(8,2),
  odometer_km NUMERIC(10,1),
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dispatch_id UUID UNIQUE REFERENCES dispatches(id) ON DELETE CASCADE,
  freight_amount NUMERIC(12,2) NOT NULL,
  accessorial_charges NUMERIC(12,2) DEFAULT 0,
  penalty_amount NUMERIC(12,2) DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'Unpaid'
    CHECK (status IN ('Unpaid', 'Partially Paid', 'Paid')),
  issued_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id UUID,
  action VARCHAR(80) NOT NULL,
  details JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

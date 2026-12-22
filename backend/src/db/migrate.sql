-- Safe to run repeatedly; keeps existing data
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(10,2);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS declared_value NUMERIC(14,2);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE trucks ADD COLUMN IF NOT EXISTS unit_number TEXT;
ALTER TABLE trucks ADD COLUMN IF NOT EXISTS mileage_km INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS driver_level TEXT NOT NULL DEFAULT 'Newbie';
ALTER TABLE truck_maintenance_logs ALTER COLUMN cost TYPE NUMERIC(14,2);
-- Fleet owners registered without a company get one, so drivers can find them
DO $$ DECLARE u RECORD; c BIGINT; BEGIN
  FOR u IN SELECT id, full_name FROM users WHERE role = 'fleet_company' AND company_id IS NULL LOOP
    INSERT INTO companies (name, company_type) VALUES (u.full_name || ' Transport', 'fleet') RETURNING id INTO c;
    UPDATE users SET company_id = c WHERE id = u.id;
    UPDATE trucks SET company_id = c WHERE owner_user_id = u.id AND company_id IS NULL;
  END LOOP;
END $$;
-- Drivers with no fleet and no pending request use their own truck
UPDATE users u SET driver_mode='independent' WHERE role='driver' AND company_id IS NULL AND driver_mode IS DISTINCT FROM 'independent'
  AND NOT EXISTS(SELECT 1 FROM driver_enrollments e WHERE e.driver_id=u.id AND e.status='pending');

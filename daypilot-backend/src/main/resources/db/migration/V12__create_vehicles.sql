CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL DEFAULT 'bike',
    make VARCHAR(100),
    model VARCHAR(100),
    year_of_make INT,
    plate_number VARCHAR(20),
    insurance_expiry DATE,
    rc_expiry DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE fuel_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    liters DECIMAL(8,2) NOT NULL,
    total_cost DECIMAL(10,2) NOT NULL,
    odometer_reading INT NOT NULL,
    is_full_tank BOOLEAN NOT NULL DEFAULT true,
    notes VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE service_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    service_type VARCHAR(100) NOT NULL,
    cost DECIMAL(10,2),
    odometer_reading INT,
    notes VARCHAR(500),
    next_service_date DATE,
    next_service_km INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicles_user_id ON vehicles(user_id);
CREATE INDEX idx_fuel_logs_vehicle_id ON fuel_logs(vehicle_id);
CREATE INDEX idx_service_logs_vehicle_id ON service_logs(vehicle_id);

-- ============================================================
-- Vehicle Parking Management — SQLite schema & seed data
-- Run with: sqlite3 vehicle_parking.db < database/schema.sql
-- ============================================================

-- Slots: each physical parking space (status prevents double booking)
DROP TABLE IF EXISTS parking;
DROP TABLE IF EXISTS slots;

CREATE TABLE slots (
  slot_number INTEGER NOT NULL PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied'))
);

-- Parking history: NULL exit_time + fee means vehicle is still inside
CREATE TABLE parking (
  id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  vehicle_number TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('car', 'bike')),
  slot_number INTEGER NOT NULL,
  entry_time TEXT NOT NULL,  -- SQLite uses TEXT for datetime
  exit_time TEXT DEFAULT NULL,
  fee REAL DEFAULT NULL,
  FOREIGN KEY (slot_number) REFERENCES slots (slot_number)
);

-- Create indexes
CREATE INDEX idx_vehicle_active ON parking (vehicle_number, exit_time);
CREATE INDEX idx_entry_time ON parking (entry_time);

-- Seed 20 slots (change the loop or add rows if you need more)
INSERT INTO slots (slot_number, status) VALUES
  (1, 'available'), (2, 'available'), (3, 'available'), (4, 'available'), (5, 'available'),
  (6, 'available'), (7, 'available'), (8, 'available'), (9, 'available'), (10, 'available'),
  (11, 'available'), (12, 'available'), (13, 'available'), (14, 'available'), (15, 'available'),
  (16, 'available'), (17, 'available'), (18, 'available'), (19, 'available'), (20, 'available');

-- Optional: view for "currently parked" vehicles
-- CREATE VIEW currently_parked AS
-- SELECT id, vehicle_number, vehicle_type, slot_number, entry_time
-- FROM parking WHERE exit_time IS NULL;
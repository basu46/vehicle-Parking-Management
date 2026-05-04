-- ============================================================
-- Vehicle Parking Management — MySQL schema & seed data
-- Run in MySQL Workbench, phpMyAdmin, or: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS vehicle_parking
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vehicle_parking;

-- Slots: each physical parking space (status prevents double booking)
DROP TABLE IF EXISTS parking;
DROP TABLE IF EXISTS slots;

CREATE TABLE slots (
  slot_number INT NOT NULL PRIMARY KEY,
  status ENUM('available', 'occupied') NOT NULL DEFAULT 'available'
) ENGINE=InnoDB;

-- Parking history: NULL exit_time + fee means vehicle is still inside
CREATE TABLE parking (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  vehicle_number VARCHAR(32) NOT NULL,
  vehicle_type ENUM('car', 'bike') NOT NULL,
  slot_number INT NOT NULL,
  entry_time DATETIME NOT NULL,
  exit_time DATETIME NULL DEFAULT NULL,
  fee DECIMAL(10, 2) NULL DEFAULT NULL,
  CONSTRAINT fk_parking_slot FOREIGN KEY (slot_number) REFERENCES slots (slot_number)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_vehicle_active (vehicle_number, exit_time),
  INDEX idx_entry_time (entry_time)
) ENGINE=InnoDB;

-- Seed 20 slots (change the loop or add rows if you need more)
INSERT INTO slots (slot_number, status) VALUES
  (1, 'available'), (2, 'available'), (3, 'available'), (4, 'available'), (5, 'available'),
  (6, 'available'), (7, 'available'), (8, 'available'), (9, 'available'), (10, 'available'),
  (11, 'available'), (12, 'available'), (13, 'available'), (14, 'available'), (15, 'available'),
  (16, 'available'), (17, 'available'), (18, 'available'), (19, 'available'), (20, 'available');

-- Optional: view for “currently parked” vehicles
-- CREATE OR REPLACE VIEW currently_parked AS
-- SELECT id, vehicle_number, vehicle_type, slot_number, entry_time
-- FROM parking WHERE exit_time IS NULL;

/**
 * Business logic for vehicle entry, exit, slots, and dashboard.
 * Fees: bike ₹20/hour, car ₹40/hour (partial hours round up).
 */
const db = require('../db');

const BIKE_RATE = 20;
const CAR_RATE = 40;

/** Turn SQLite errors into a clear message for the UI */
function dbErrorMessage(err) {
  if (!err) return 'Unknown error. Check the terminal where the server is running.';
  if (err.message) {
    return `Database error: ${err.message}`;
  }
  return 'Server error. See the Node.js terminal for details.';
}

/** Billable hours: at least 1 hour; partial hours count as a full hour */
function billableHours(entryTime, exitTime) {
  const ms = exitTime.getTime() - entryTime.getTime();
  if (ms <= 0) return 1;
  const hours = ms / (1000 * 60 * 60);
  return Math.max(1, Math.ceil(hours));
}

function computeFee(vehicleType, entryTime, exitTime) {
  const hours = billableHours(entryTime, exitTime);
  const rate = vehicleType === 'bike' ? BIKE_RATE : CAR_RATE;
  return hours * rate;
}

/**
 * POST /entry
 * Body: { vehicle_number, vehicle_type: 'car'|'bike', slot_number }
 */
async function vehicleEntry(req, res) {
  const { vehicle_number, vehicle_type, slot_number } = req.body;

  if (!vehicle_number || !vehicle_type || slot_number === undefined || slot_number === null) {
    return res.status(400).json({
      success: false,
      message: 'vehicle_number, vehicle_type, and slot_number are required.',
    });
  }

  const type = String(vehicle_type).toLowerCase();
  if (type !== 'car' && type !== 'bike') {
    return res.status(400).json({
      success: false,
      message: 'vehicle_type must be "car" or "bike".',
    });
  }

  const slot = parseInt(slot_number, 10);
  if (Number.isNaN(slot)) {
    return res.status(400).json({
      success: false,
      message: 'slot_number must be a valid number.',
    });
  }

  try {
    // Same vehicle cannot be parked twice
    const active = await db.getAsync(
      `SELECT id FROM parking 
       WHERE UPPER(TRIM(vehicle_number)) = UPPER(TRIM(?)) AND exit_time IS NULL`,
      [vehicle_number]
    );
    if (active) {
      return res.status(409).json({
        success: false,
        message: 'This vehicle is already inside the parking. Use exit first.',
      });
    }

    const slotRow = await db.getAsync(
      'SELECT status FROM slots WHERE slot_number = ?',
      [slot]
    );
    if (!slotRow) {
      return res.status(404).json({
        success: false,
        message: 'Slot does not exist.',
      });
    }
    if (slotRow.status !== 'available') {
      return res.status(409).json({
        success: false,
        message: 'This slot is already occupied. Choose another slot.',
      });
    }

    const entryTime = new Date();
    await db.runAsync(
      `INSERT INTO parking (vehicle_number, vehicle_type, slot_number, entry_time, exit_time, fee)
       VALUES (?, ?, ?, ?, NULL, NULL)`,
      [vehicle_number.trim(), type, slot, entryTime.toISOString()]
    );

    await db.runAsync(
      "UPDATE slots SET status = 'occupied' WHERE slot_number = ?",
      [slot]
    );

    return res.status(201).json({
      success: true,
      message: 'Vehicle entry recorded.',
      data: {
        vehicle_number: vehicle_number.trim(),
        vehicle_type: type,
        slot_number: slot,
        entry_time: entryTime.toISOString(),
      },
    });
  } catch (err) {
    console.error('vehicleEntry error:', err);
    return res.status(500).json({
      success: false,
      message: dbErrorMessage(err),
    });
  }
}

/**
 * POST /exit
 * Body: { vehicle_number }
 */
async function vehicleExit(req, res) {
  const { vehicle_number } = req.body;

  if (!vehicle_number) {
    return res.status(400).json({
      success: false,
      message: 'vehicle_number is required.',
    });
  }

  try {
    const row = await db.getAsync(
      `SELECT id, vehicle_type, slot_number, entry_time 
       FROM parking 
       WHERE UPPER(TRIM(vehicle_number)) = UPPER(TRIM(?)) AND exit_time IS NULL`,
      [vehicle_number]
    );

    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'No active parking found for this vehicle number.',
      });
    }

    const entryTime = new Date(row.entry_time);
    const exitTime = new Date();
    const fee = computeFee(row.vehicle_type, entryTime, exitTime);
    const hours = billableHours(entryTime, exitTime);

    await db.runAsync(
      'UPDATE parking SET exit_time = ?, fee = ? WHERE id = ?',
      [exitTime.toISOString(), fee, row.id]
    );

    await db.runAsync(
      "UPDATE slots SET status = 'available' WHERE slot_number = ?",
      [row.slot_number]
    );

    return res.json({
      success: true,
      message: 'Vehicle exit recorded.',
      data: {
        vehicle_number: vehicle_number.trim(),
        vehicle_type: row.vehicle_type,
        slot_number: row.slot_number,
        entry_time: entryTime.toISOString(),
        exit_time: exitTime.toISOString(),
        duration_hours_billed: hours,
        fee: fee,
      },
    });
  } catch (err) {
    console.error('vehicleExit error:', err);
    return res.status(500).json({
      success: false,
      message: dbErrorMessage(err),
    });
  }
}

/** GET /slots — all slots with status */
async function getSlots(req, res) {
  try {
    const slots = await db.allAsync(
      'SELECT slot_number, status FROM slots ORDER BY slot_number ASC'
    );
    const total = slots.length;
    const available = slots.filter((s) => s.status === 'available').length;
    const occupied = total - available;

    return res.json({
      success: true,
      data: {
        total_slots: total,
        available_count: available,
        occupied_count: occupied,
        slots,
      },
    });
  } catch (err) {
    console.error('getSlots error:', err);
    return res.status(500).json({
      success: false,
      message: dbErrorMessage(err),
    });
  }
}

/** GET /dashboard — summary stats */
async function getDashboard(req, res) {
  try {
    const parkedRow = await db.getAsync(
      'SELECT COUNT(*) AS c FROM parking WHERE exit_time IS NULL'
    );
    const total_vehicles_parked = parkedRow.c;

    const slotRow = await db.getAsync(
      "SELECT COUNT(*) AS c FROM slots WHERE status = 'available'"
    );
    const available_slots = slotRow.c;

    const earnRow = await db.getAsync(
      'SELECT COALESCE(SUM(fee), 0) AS total FROM parking WHERE fee IS NOT NULL'
    );
    const total_earnings = Number(earnRow.total);

    const totalSlotRow = await db.getAsync('SELECT COUNT(*) AS c FROM slots');
    const total_slots = totalSlotRow.c;

    return res.json({
      success: true,
      data: {
        total_vehicles_parked,
        available_slots,
        total_slots,
        total_earnings,
      },
    });
  } catch (err) {
    console.error('getDashboard error:', err);
    return res.status(500).json({
      success: false,
      message: dbErrorMessage(err),
    });
  }
}

module.exports = {
  vehicleEntry,
  vehicleExit,
  getSlots,
  getDashboard,
};

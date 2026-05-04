/**
 * REST-style routes for the parking API.
 */
const express = require('express');
const router = express.Router();
const {
  vehicleEntry,
  vehicleExit,
  getSlots,
  getDashboard,
} = require('../controllers/parkingController');

// Vehicle entry — records time on server
router.post('/entry', vehicleEntry);

// Vehicle exit — duration, fee, free slot
router.post('/exit', vehicleExit);

// All slots + availability summary
router.get('/slots', getSlots);

// Dashboard numbers
router.get('/dashboard', getDashboard);

module.exports = router;

/**
 * Main Express server — serves API routes and static files from /public.
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const parkingRoutes = require('./routes/parkingRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const db = require('./db');

// Parse JSON bodies (for POST /entry and POST /exit)
app.use(express.json());

// API routes (must be before static files if you ever add a catch-all)
app.use(parkingRoutes);

// Frontend: HTML, CSS, JS from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Friendly home route — dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global error handler (4 parameters tell Express this is an error handler)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

const server = app.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Open the app: http://localhost:${PORT}/`);
  try {
    await db.initializePromise;
    await db.getAsync('SELECT 1');
    console.log('SQLite: connection OK');
  } catch (e) {
    console.error('\n*** SQLite connection failed ***');
    console.error(e.message);
    console.error('The web pages will show errors until this is fixed.');
    console.error('Steps: 1) Ensure database file is accessible');
    console.error('       2) Ensure database/schema_sqlite.sql exists and is valid\n');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop any process using this port and restart the app.`);
  } else {
    console.error('Server error:', error);
  }
});

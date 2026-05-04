# Vehicle Parking Management System

A small full-stack demo: **Bootstrap** frontend, **Node.js + Express** API, **MySQL** database. It supports vehicle entry/exit, slot status, fees (bike ₹20/hour, car ₹40/hour), and a simple dashboard.

## Folder structure

```
Vehicle Parking/
├── server.js              # Express app entry
├── db.js                  # MySQL connection pool
├── package.json
├── .env.example           # Copy to .env and edit
├── database/
│   └── schema.sql         # Tables + seed slots
├── routes/
│   └── parkingRoutes.js   # POST /entry, /exit — GET /slots, /dashboard
├── controllers/
│   └── parkingController.js
└── public/                # Static UI
    ├── index.html         # Dashboard
    ├── entry.html
    ├── exit.html
    ├── slots.html
    ├── css/style.css
    └── js/
```

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [MySQL](https://dev.mysql.com/downloads/mysql/) Server (local install or XAMPP/WAMP MySQL)

## How to connect MySQL

1. Start the MySQL service (Windows: *Services* → *MySQL*, or start from XAMPP Control Panel).
2. Log in as root (or your user) in **MySQL Workbench**, **phpMyAdmin**, or the command line:
   ```bash
   mysql -u root -p
   ```
3. Create the database and tables by running the provided script (see below). That creates database `vehicle_parking` and user `root` only needs permission to use it.
4. Copy `.env.example` to `.env` in the project root and set:
   - `DB_HOST` — usually `localhost`
   - `DB_USER` — e.g. `root`
   - `DB_PASSWORD` — your MySQL password (empty string if none)
   - `DB_NAME` — `vehicle_parking`
   - `PORT` — `3000` (optional)

The app uses the `mysql2` package; `db.js` creates a **connection pool** so multiple requests can share connections efficiently.

## SQL — run the schema

**Option A — Command line (project folder):**

```bash
mysql -u root -p < database/schema.sql
```

**Option B — MySQL Workbench:** File → Open SQL Script → select `database/schema.sql` → execute (lightning bolt).

**Option C — phpMyAdmin:** Import → choose `schema.sql` → Go.

### Main SQL you get from `schema.sql`

- `CREATE DATABASE vehicle_parking;`
- `CREATE TABLE slots (...)` — `slot_number`, `status` (`available` / `occupied`)
- `CREATE TABLE parking (...)` — `id`, `vehicle_number`, `vehicle_type`, `slot_number`, `entry_time`, `exit_time`, `fee`
- `INSERT` — seeds **20** slots (all `available` initially)

### Useful manual queries (learning / debugging)

```sql
USE vehicle_parking;

-- All slots
SELECT * FROM slots ORDER BY slot_number;

-- Currently parked (no exit yet)
SELECT * FROM parking WHERE exit_time IS NULL;

-- History with fees
SELECT * FROM parking WHERE exit_time IS NOT NULL ORDER BY exit_time DESC;

-- Total earnings
SELECT COALESCE(SUM(fee), 0) AS total_earnings FROM parking WHERE fee IS NOT NULL;
```

## npm install commands

Open a terminal in the project folder (in VS Code: **Terminal → New Terminal**).

```bash
cd "c:\Users\Basavaraj\OneDrive\Desktop\Vehicle Parking"
npm install
```

Dependencies installed: `express`, `mysql2`, `dotenv`.

## Step-by-step: run in VS Code

1. **Open the folder:** *File → Open Folder* → select `Vehicle Parking`.
2. **Create `.env`:** Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`) and set your MySQL password.
3. **Run SQL:** Execute `database/schema.sql` once (see above).
4. **Install packages:** In the integrated terminal, run `npm install`.
5. **Start the server:** `npm start` (or `node server.js`).
6. **Browser:** Open `http://localhost:3000/` (or the port in `.env`).

You should see the Dashboard. Use **Entry**, **Exit**, and **Slots** from the navbar.

**Important:** Open the site via `http://localhost:3000/...` (the Express server). Opening HTML files as `file://` will break API calls.

## API routes

| Method | Path | Body / note |
|--------|------|-------------|
| `POST` | `/entry` | `{ "vehicle_number", "vehicle_type": "car"\|"bike", "slot_number" }` |
| `POST` | `/exit` | `{ "vehicle_number" }` |
| `GET` | `/slots` | Returns all slots + counts |
| `GET` | `/dashboard` | Parked count, available slots, total earnings |

Responses are JSON: `{ success, message?, data? }`. Errors use 400 / 404 / 409 / 500 with a clear `message`.

## Business rules (implemented)

- **Entry:** Server sets `entry_time`. Slot must exist and be `available`. Same vehicle cannot enter twice without exiting.
- **Exit:** Finds open session by `vehicle_number`, sets `exit_time` and `fee`, marks slot `available`.
- **Fee:** Bike ₹20/hour, car ₹40/hour; **billed hours** = at least 1, partial hours **round up**.
- **Dashboard:** Counts active parkings, available slots, sum of all recorded `fee` values.

## Troubleshooting

- **`ECONNREFUSED` / database errors:** MySQL not running, or wrong `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` in `.env`.
- **Empty dashboard / slots:** Schema not run, or database name mismatch.
- **Port in use:** Change `PORT` in `.env` or stop the other process using port 3000.

---

MIT license — use freely for learning.

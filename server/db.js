import sqlite3 from "sqlite3";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import { buildDemoShipments } from "./demoShipments.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, "../shipments.db");

// Connect to SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Connected to SQLite database at:", dbPath);
  }
});

// Helper to run query as a promise
export const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

// Helper to get single row as a promise
export const getRow = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Helper to get all rows as a promise
export const getAllRows = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Initialize database tables and seed data
export const initDb = async () => {
  // 1. Create Users Table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL
    )
  `);

  // 2. Create Shipments Table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS shipments (
      shipmentId TEXT PRIMARY KEY,
      customer TEXT NOT NULL,
      origin TEXT NOT NULL,
      destination TEXT NOT NULL,
      status TEXT NOT NULL,
      bookingDate TEXT NOT NULL,
      eta TEXT NOT NULL,
      deliveredDate TEXT,
      delayDays INTEGER DEFAULT 0,
      mode TEXT NOT NULL,
      customsHold INTEGER DEFAULT 0
    )
  `);

  // 3. Create Report Logs Table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS report_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reportDate TEXT NOT NULL,
      sentAt TEXT NOT NULL,
      sentBy TEXT NOT NULL,
      recipient TEXT NOT NULL,
      status TEXT NOT NULL
    )
  `);

  // Seed default users if empty
  const userCount = await getRow("SELECT count(*) as count FROM users");
  if (userCount.count === 0) {
    console.log("Seeding default users...");
    const users = [
      { username: "admin", password: "admin123", role: "Administrator", name: "System Admin" },
      { username: "ops", password: "ops123", role: "Operations", name: "Ops Officer" },
      { username: "viewer", password: "viewer123", role: "Viewer", name: "Executive Viewer" }
    ];

    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await runQuery(
        "INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)",
        [user.username, hashedPassword, user.role, user.name]
      );
    }
    console.log("Seeding users completed.");
  }

  // Seed default shipments if empty
  const shipmentCount = await getRow("SELECT count(*) as count FROM shipments");
  if (shipmentCount.count === 0) {
    console.log("Seeding default shipments...");
    const defaultShipments = buildDemoShipments();

    for (const sh of defaultShipments) {
      await runQuery(
        `INSERT INTO shipments 
         (shipmentId, customer, origin, destination, status, bookingDate, eta, deliveredDate, delayDays, mode, customsHold)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sh.shipmentId,
          sh.customer,
          sh.origin,
          sh.destination,
          sh.status,
          sh.bookingDate,
          sh.eta,
          sh.deliveredDate,
          sh.delayDays,
          sh.mode,
          sh.customsHold ? 1 : 0
        ]
      );
    }
    console.log("Seeding shipments completed.");
  }
};

export default db;

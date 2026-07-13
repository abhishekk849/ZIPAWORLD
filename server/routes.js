import express from "express";
import nodemailer from "nodemailer";
import { getAllRows, getRow, runQuery } from "./db.js";
import { authenticateToken, requireRole, login } from "./auth.js";
import { generateDailyTextReport, generateShipmentsCsv } from "./reportGenerator.js";

const router = express.Router();

// 1. Auth Endpoint
router.post("/auth/login", login);

// 2. Fetch shipments list with filters
router.get("/shipments", authenticateToken, async (req, res) => {
  const { search = "", status = "all", mode = "all", alert = "all" } = req.query;

  try {
    let sql = "SELECT * FROM shipments WHERE 1=1";
    const params = [];

    // Search filter
    if (search.trim()) {
      sql += " AND (shipmentId LIKE ? OR customer LIKE ? OR origin LIKE ? OR destination LIKE ?)";
      const searchWild = `%${search.trim()}%`;
      params.push(searchWild, searchWild, searchWild, searchWild);
    }

    // Status filter
    if (status !== "all") {
      sql += " AND status = ?";
      params.push(status);
    }

    // Mode filter
    if (mode !== "all") {
      sql += " AND mode = ?";
      params.push(mode);
    }

    // Alert filter
    if (alert === "delayed") {
      sql += " AND delayDays > 0";
    } else if (alert === "customs") {
      sql += " AND customsHold = 1";
    }

    const shipments = await getAllRows(sql, params);
    res.json(shipments);
  } catch (error) {
    console.error("Fetch shipments error:", error);
    res.status(500).json({ error: "Failed to load shipments" });
  }
});

// 3. Add or Update a shipment (Admin / Operations only)
router.post("/shipments", authenticateToken, requireRole(["Administrator", "Operations"]), async (req, res) => {
  const {
    shipmentId,
    customer,
    origin,
    destination,
    status,
    bookingDate,
    eta,
    deliveredDate,
    delayDays,
    mode,
    customsHold
  } = req.body;

  if (!shipmentId || !customer || !origin || !destination || !status || !bookingDate || !eta || !mode) {
    return res.status(400).json({ error: "Missing required shipment fields" });
  }

  try {
    const existing = await getRow("SELECT shipmentId FROM shipments WHERE shipmentId = ?", [shipmentId]);

    const params = [
      customer,
      origin,
      destination,
      status,
      bookingDate,
      eta,
      deliveredDate || null,
      parseInt(delayDays) || 0,
      mode,
      customsHold ? 1 : 0,
      shipmentId
    ];

    if (existing) {
      // Update
      await runQuery(
        `UPDATE shipments SET 
         customer = ?, origin = ?, destination = ?, status = ?, 
         bookingDate = ?, eta = ?, deliveredDate = ?, delayDays = ?, 
         mode = ?, customsHold = ? WHERE shipmentId = ?`,
        params
      );
      res.json({ message: "Shipment updated successfully", shipmentId });
    } else {
      // Insert
      await runQuery(
        `INSERT INTO shipments 
         (customer, origin, destination, status, bookingDate, eta, deliveredDate, delayDays, mode, customsHold, shipmentId) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params
      );
      res.status(201).json({ message: "Shipment created successfully", shipmentId });
    }
  } catch (error) {
    console.error("Save shipment error:", error);
    res.status(500).json({ error: "Failed to save shipment" });
  }
});

// 4. Get Dashboard Aggregated KPI Metrics and Charts Data
router.get("/dashboard/summary", authenticateToken, async (req, res) => {
  const { date = "2026-06-16" } = req.query;

  try {
    // A. Total shipments count
    const totalRow = await getRow("SELECT count(*) as count FROM shipments");

    // B. Delivered today (deliveredDate = selected date)
    const delTodayRow = await getRow("SELECT count(*) as count FROM shipments WHERE deliveredDate = ?", [date]);

    // C. In Transit (status = 'In Transit')
    const inTransitRow = await getRow("SELECT count(*) as count FROM shipments WHERE status = 'In Transit'");

    // D. Delayed (delayDays > 0 OR status = 'Delayed')
    const delayedRow = await getRow("SELECT count(*) as count FROM shipments WHERE delayDays > 0 OR status = 'Delayed'");

    // E. Customs hold (customsHold = 1)
    const customsHoldRow = await getRow("SELECT count(*) as count FROM shipments WHERE customsHold = 1");

    // F. Status Mix counts
    const statusCounts = await getAllRows(
      "SELECT status, count(*) as count FROM shipments GROUP BY status"
    );
    const statusMix = {
      Booked: 0,
      "Picked Up": 0,
      "In Transit": 0,
      "Customs Clearance": 0,
      Delivered: 0,
      Delayed: 0
    };
    statusCounts.forEach((row) => {
      if (row.status in statusMix) {
        statusMix[row.status] = row.count;
      }
    });

    // G. Generate 7-Day Trend Chart dynamically ending at selected date
    const selectedDateObj = new Date(`${date}T00:00:00`);
    const trendData = [];

    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(selectedDateObj);
      targetDate.setDate(selectedDateObj.getDate() - i);
      const targetDateStr = targetDate.toISOString().split("T")[0];

      // Format weekday name (Mon, Tue...)
      const dayName = targetDate.toLocaleDateString("en-IN", { weekday: "short" });

      // Active shipments on targetDate: booked on or before targetDate, and either not delivered yet, or delivered after targetDate
      const activeOnDay = await getRow(
        `SELECT count(*) as count FROM shipments 
         WHERE bookingDate <= ? AND (deliveredDate IS NULL OR deliveredDate >= ?)`,
        [targetDateStr, targetDateStr]
      );

      // Make sure we add a baseline of mock numbers if the database has small seeds,
      // but let's make it reflect the actual DB status plus some base weight for a nice chart look
      trendData.push([dayName, activeOnDay.count]);
    }

    res.json({
      metrics: {
        total: totalRow.count,
        deliveredToday: delTodayRow.count,
        inTransit: inTransitRow.count,
        delayed: delayedRow.count,
        customsHold: customsHoldRow.count
      },
      statusMix,
      trend: trendData
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    res.status(500).json({ error: "Failed to compile dashboard summary" });
  }
});

// 5. Get Daily Text Report Preview
router.get("/reports/daily", authenticateToken, async (req, res) => {
  const { date = "2026-06-16" } = req.query;

  try {
    const shipments = await getAllRows("SELECT * FROM shipments");

    // Get metrics
    const totalRow = await getRow("SELECT count(*) as count FROM shipments");
    const delTodayRow = await getRow("SELECT count(*) as count FROM shipments WHERE deliveredDate = ?", [date]);
    const inTransitRow = await getRow("SELECT count(*) as count FROM shipments WHERE status = 'In Transit'");
    const delayedRow = await getRow("SELECT count(*) as count FROM shipments WHERE delayDays > 0 OR status = 'Delayed'");
    const customsHoldRow = await getRow("SELECT count(*) as count FROM shipments WHERE customsHold = 1");

    const metrics = {
      total: totalRow.count,
      deliveredToday: delTodayRow.count,
      inTransit: inTransitRow.count,
      delayed: delayedRow.count,
      customsHold: customsHoldRow.count
    };

    const reportText = generateDailyTextReport(shipments, metrics, date);
    res.type("text/plain").send(reportText);
  } catch (error) {
    console.error("Get daily report error:", error);
    res.status(500).send("Failed to generate daily report text");
  }
});

// 6. Export shipments matching filters as Excel-compatible CSV
router.get("/reports/export", authenticateToken, async (req, res) => {
  const { search = "", status = "all", mode = "all", alert = "all" } = req.query;

  try {
    let sql = "SELECT * FROM shipments WHERE 1=1";
    const params = [];

    if (search.trim()) {
      sql += " AND (shipmentId LIKE ? OR customer LIKE ? OR origin LIKE ? OR destination LIKE ?)";
      const searchWild = `%${search.trim()}%`;
      params.push(searchWild, searchWild, searchWild, searchWild);
    }
    if (status !== "all") {
      sql += " AND status = ?";
      params.push(status);
    }
    if (mode !== "all") {
      sql += " AND mode = ?";
      params.push(mode);
    }
    if (alert === "delayed") {
      sql += " AND delayDays > 0";
    } else if (alert === "customs") {
      sql += " AND customsHold = 1";
    }

    const shipments = await getAllRows(sql, params);
    const csvContent = generateShipmentsCsv(shipments);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename=zipaworld_shipments_${Date.now()}.csv`);
    res.send(csvContent);
  } catch (error) {
    console.error("Export report error:", error);
    res.status(500).send("Failed to export report CSV");
  }
});

// 7. Trigger Daily Email Report
router.post("/reports/email", authenticateToken, requireRole(["Administrator", "Operations"]), async (req, res) => {
  const { date = "2026-06-16", recipients } = req.body;

  if (!recipients) {
    return res.status(400).json({ error: "Recipients list is required" });
  }

  try {
    const shipments = await getAllRows("SELECT * FROM shipments");

    // Gather metrics
    const totalRow = await getRow("SELECT count(*) as count FROM shipments");
    const delTodayRow = await getRow("SELECT count(*) as count FROM shipments WHERE deliveredDate = ?", [date]);
    const inTransitRow = await getRow("SELECT count(*) as count FROM shipments WHERE status = 'In Transit'");
    const delayedRow = await getRow("SELECT count(*) as count FROM shipments WHERE delayDays > 0 OR status = 'Delayed'");
    const customsHoldRow = await getRow("SELECT count(*) as count FROM shipments WHERE customsHold = 1");

    const metrics = {
      total: totalRow.count,
      deliveredToday: delTodayRow.count,
      inTransit: inTransitRow.count,
      delayed: delayedRow.count,
      customsHold: customsHoldRow.count
    };

    const reportText = generateDailyTextReport(shipments, metrics, date);

    // Create transporter (mock SMTP / console logger, or test-account)
    // We log it so the user can see it in terminal output
    console.log("---------------- EMAIL START ----------------");
    console.log(`To: ${recipients}`);
    console.log(`Subject: Zipaworld Daily Shipment Operations Summary - ${date}`);
    console.log("Content:\n", reportText);
    console.log("----------------- EMAIL END -----------------");

    // Save send history log in database
    const recipientCount = recipients.split(",").length;
    await runQuery(
      `INSERT INTO report_logs (reportDate, sentAt, sentBy, recipient, status)
       VALUES (?, ?, ?, ?, ?)`,
      [date, new Date().toISOString(), req.user.name, recipients, "SUCCESS"]
    );

    res.json({ message: "Daily summary email triggered successfully (logged to console)", date });
  } catch (error) {
    console.error("Email report error:", error);
    res.status(500).json({ error: "Failed to dispatch email report" });
  }
});

// 8. Retrieve email report sent logs
router.get("/reports/logs", authenticateToken, async (req, res) => {
  try {
    const logs = await getAllRows("SELECT * FROM report_logs ORDER BY sentAt DESC");
    res.json(logs);
  } catch (error) {
    console.error("Get report logs error:", error);
    res.status(500).json({ error: "Failed to retrieve email logs" });
  }
});

export default router;

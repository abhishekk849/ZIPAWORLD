import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { initDb } from "./db.js";
import apiRouter from "./routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for dev support (allows frontend at port 5173 to connect to backend at port 5000)
app.use(cors());

// Parse incoming request JSON bodies
app.use(express.json());

// Mount Backend API Router
app.use("/api", apiRouter);

// Serve Vite production build static files (for preview / release runs)
const distPath = path.join(__dirname, "../dist");
app.use(express.static(distPath));

// For all non-API paths, fall back to index.html to support client-side routing
app.get("*", (req, res, next) => {
  // If request is for an API endpoint that doesn't exist, return 404
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Endpoint not found" });
  }
  res.sendFile(path.join(distPath, "index.html"));
});

// Initialize database and start the server
const startServer = async () => {
  try {
    await initDb();
    console.log("Database initialized successfully.");

    app.listen(PORT, "127.0.0.1", () => {
      console.log(`Zipaworld backend server listening at http://127.0.0.1:${PORT}`);
    });
  } catch (error) {
    console.error("Critical: Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

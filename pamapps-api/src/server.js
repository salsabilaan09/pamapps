const express = require("express");
const cors = require("cors");
const pool = require("./db");
const divisiRoutes = require("./routes/divisi");
const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Cek koneksi database
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", message: "Database terhubung." });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Daftarkan routes
app.use("/api/divisi", divisiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.listen(PORT, () => {
  console.log(`Backend berjalan di http://localhost:${PORT}`);
});
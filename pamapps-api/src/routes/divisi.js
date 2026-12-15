const express = require("express");
const pool = require("../db");

const router = express.Router();

// GET /api/divisi
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, kode_divisi, nama_divisi, id_area FROM "divisi" ORDER BY id ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
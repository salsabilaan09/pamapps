const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username dan password wajib diisi.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT id, npp, nama, username, role, password, profile, lokasi
       FROM "user"
       WHERE username = $1
       LIMIT 1`,
      [String(username).trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Username atau password salah.",
      });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(String(password), user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Username atau password salah.",
      });
    }

    const { password: _, ...safeUser } = user;

    return res.json({
      message: "Login berhasil.",
      user: safeUser,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
});

module.exports = router;
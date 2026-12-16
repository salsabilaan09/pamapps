const pool = require("../../../db");

async function findUserByUsername(username) {
  const result = await pool.query(
    `SELECT id, npp, nama, username, role, password, profile, lokasi
     FROM "user"
     WHERE username = $1
     LIMIT 1`,
    [username]
  );

  return result.rows[0] || null;
}

module.exports = { findUserByUsername };

const pool = require("../../../db");

async function findAll() {
  const { rows } = await pool.query(
    'SELECT id, kode_divisi, nama_divisi, id_area FROM "divisi" ORDER BY id ASC'
  );

  return rows;
}

module.exports = { findAll };

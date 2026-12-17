const pool = require("../../../db");

async function findStats() {
  const [validationResult, pklResult, partnerResult] = await Promise.all([
    pool.query(`
      SELECT
        COALESCE(SUM(jml_validasi) FILTER (
          WHERE tgl_hadir = to_char(CURRENT_DATE, 'YYYY-MM-DD')
        ), 0) AS "validasiHariIni",
        COALESCE(SUM(jml_validasi) FILTER (
          WHERE substring(tgl_hadir from 1 for 7) = to_char(CURRENT_DATE, 'YYYY-MM')
        ), 0) AS "validasiBulanIni",
        COALESCE(SUM(jml_validasi) FILTER (
          WHERE substring(tgl_hadir from 1 for 4) = to_char(CURRENT_DATE, 'YYYY')
        ), 0) AS "validasiTahunIni"
      FROM "validasi"
      WHERE tgl_hadir ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    `),
    pool.query(`
      SELECT COUNT(*) AS total
      FROM "nopkl"
      WHERE tgl_reg = to_char(CURRENT_DATE, 'YYYY-MM-DD')
    `),
    pool.query(`
      SELECT COUNT(*) AS total
      FROM "norekanan"
      WHERE tgl_reg = to_char(CURRENT_DATE, 'YYYY-MM-DD')
    `),
  ]);

  return {
    validasiHariIni: Number(validationResult.rows[0].validasiHariIni),
    validasiBulanIni: Number(validationResult.rows[0].validasiBulanIni),
    validasiTahunIni: Number(validationResult.rows[0].validasiTahunIni),
    registrasiPkl: Number(pklResult.rows[0].total),
    registrasiRekanan: Number(partnerResult.rows[0].total),
  };
}

async function findValidationChart(filter, year) {
  if (filter === "keseluruhan") {
    const { rows } = await pool.query(
      `
        WITH monthly AS (
          SELECT
            substring(tgl_hadir from 6 for 2)::integer AS month,
            SUM(COALESCE(jml_validasi, 0)) AS value
          FROM "validasi"
          WHERE tgl_hadir ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
            AND substring(tgl_hadir from 1 for 4) = $1
          GROUP BY substring(tgl_hadir from 6 for 2)::integer
        )
        SELECT months.month, COALESCE(monthly.value, 0) AS value
        FROM generate_series(1, 12) AS months(month)
        LEFT JOIN monthly ON monthly.month = months.month
        ORDER BY months.month
      `,
      [year],
    );
    return rows;
  }

  const periodCondition = filter === "divisi-bulan"
    ? "substring(tgl_hadir from 1 for 7) = ($1 || '-' || to_char(CURRENT_DATE, 'MM'))"
    : "substring(tgl_hadir from 1 for 4) = $1";
  const limitClause = filter === "validasi-terbanyak" ? "LIMIT 10" : "";

  const { rows } = await pool.query(
    `
      SELECT
        COALESCE(NULLIF(BTRIM(divisi), ''), 'Tidak diketahui') AS label,
        SUM(COALESCE(jml_validasi, 0)) AS value
      FROM "validasi"
      WHERE tgl_hadir ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
        AND ${periodCondition}
      GROUP BY COALESCE(NULLIF(BTRIM(divisi), ''), 'Tidak diketahui')
      ORDER BY value DESC, label ASC
      ${limitClause}
    `,
    [year],
  );
  return rows;
}

async function findRegistrationsByYear() {
  const { rows } = await pool.query(`
    SELECT substring(tgl_reg from 1 for 4) AS year, COUNT(*) AS value
    FROM "nopkl"
    WHERE tgl_reg ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    GROUP BY substring(tgl_reg from 1 for 4)
    ORDER BY year ASC
  `);
  return rows;
}

module.exports = { findStats, findValidationChart, findRegistrationsByYear };

const dashboardService = require("./service");

const FILTERS = new Set([
  "keseluruhan",
  "divisi-bulan",
  "divisi-tahun",
  "validasi-terbanyak",
]);

async function getSummary(req, res) {
  const filter = req.query.filter || "keseluruhan";
  const year = req.query.tahun || String(new Date().getFullYear());

  if (!FILTERS.has(filter)) {
    return res.status(400).json({ message: "Filter dashboard tidak valid." });
  }

  if (!/^[0-9]{4}$/.test(year) || Number(year) < 1900) {
    return res.status(400).json({ message: "Tahun dashboard tidak valid." });
  }

  try {
    const summary = await dashboardService.getSummary(filter, year);
    return res.json(summary);
  } catch (error) {
    console.error("Gagal memuat ringkasan dashboard:", error);
    return res.status(500).json({ message: "Gagal memuat data dashboard." });
  }
}

module.exports = { getSummary };

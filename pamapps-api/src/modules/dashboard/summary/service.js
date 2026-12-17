const dashboardRepository = require("./repository");

const MONTH_LABELS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

async function getSummary(filter, year) {
  const [stats, validations, registrations] = await Promise.all([
    dashboardRepository.findStats(),
    dashboardRepository.findValidationChart(filter, year),
    dashboardRepository.findRegistrationsByYear(),
  ]);

  return {
    ...stats,
    charts: {
      validasi: validations.map((row) => ({
        label: row.month ? MONTH_LABELS[Number(row.month) - 1] : row.label,
        value: Number(row.value),
      })),
      registrasiPkl: registrations.map((row) => ({
        label: String(row.year),
        value: Number(row.value),
      })),
    },
  };
}

module.exports = { getSummary };

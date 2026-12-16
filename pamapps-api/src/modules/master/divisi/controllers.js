const divisiService = require("./service");

async function listDivisi(req, res) {
  try {
    const divisi = await divisiService.listDivisi();
    return res.json(divisi);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { listDivisi };

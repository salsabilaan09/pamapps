const divisiRepository = require("./repository");

async function listDivisi() {
  return divisiRepository.findAll();
}

module.exports = { listDivisi };

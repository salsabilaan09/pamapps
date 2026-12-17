const bcrypt = require("bcryptjs");
const authRepository = require("./repository");

async function login(username, password) {
  const user = await authRepository.findUserByUsername(String(username).trim());
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return null;
  }

  const { password: _, ...safeUser } = user;
  return safeUser;
}

module.exports = { login };

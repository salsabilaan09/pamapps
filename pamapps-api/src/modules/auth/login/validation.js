function validateLogin(input) {
  if (!input || !input.username || !input.password) {
    return "Username dan password wajib diisi.";
  }

  return null;
}

module.exports = { validateLogin };

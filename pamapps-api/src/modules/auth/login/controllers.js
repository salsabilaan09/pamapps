const authService = require("./service");
const { validateLogin } = require("./validation");

async function login(req, res) {
  const validationError = validateLogin(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const user = await authService.login(req.body.username, req.body.password);
    if (!user) {
      return res.status(401).json({
        message: "Username atau password salah.",
      });
    }

    return res.json({
      message: "Login berhasil.",
      user,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
}

module.exports = { login };

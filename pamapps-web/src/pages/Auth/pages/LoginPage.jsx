import { useState } from "react";

const PESAN_LOGIN = {
  salah: {
    variant: "warning",
    judul: "UPSS !",
    isi: "Username / NPP atau password salah.",
  },
  nouser: {
    variant: "warning",
    judul: "UPSS !",
    isi: "Username / NPP atau password salah.",
  },
  gagal: {
    variant: "warning",
    judul: "UPSS !",
    isi: "Login tidak dapat diproses. Coba lagi beberapa saat.",
  },
  csrf: {
    variant: "warning",
    judul: "Sesi Kedaluwarsa",
    isi: "Halaman login sudah terlalu lama dibuka. Muat ulang lalu coba lagi.",
  },
  metode: {
    variant: "warning",
    judul: "Tidak Valid",
    isi: "Login harus dikirim dari form ini.",
  },
  terkunci: {
    variant: "danger",
    judul: "Sementara Dikunci",
    isi: "Terlalu banyak percobaan login gagal dari jaringan Anda. Coba lagi nanti atau hubungi admin.",
  },
  habis_sesi: {
    variant: "warning",
    judul: "Sesi Berakhir",
    isi: "Sesi Anda sudah berakhir, silakan login kembali.",
  },
  keluar: {
    variant: "success",
    judul: "Berhasil Keluar",
    isi: "Anda sudah keluar dari aplikasi.",
  },
};

export default function LoginPage({ onLoginSuccess }) {
  const [npp, setNpp] = useState("");
  const [password, setPassword] = useState("");
  const [logoError, setLogoError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [alertData, setAlertData] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const kode = params.get("pesan") || "";
    return PESAN_LOGIN[kode] || null;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlertData(null);
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: npp.trim(),
          npp: npp.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          setAlertData(PESAN_LOGIN.salah);
        } else if (response.status === 429) {
          setAlertData(PESAN_LOGIN.terkunci);
        } else {
          setAlertData({
            variant: "warning",
            judul: "UPSS !",
            isi: data.message || PESAN_LOGIN.gagal.isi,
          });
        }
        return;
      }

      if (data.user) {
        localStorage.setItem("pamapps_user", JSON.stringify(data.user));
        onLoginSuccess?.(data.user);
      } else {
        setAlertData(PESAN_LOGIN.gagal);
      }
    } catch (err) {
      console.error("Error koneksi login:", err);
      setAlertData({
        variant: "danger",
        judul: "Koneksi Gagal",
        isi: "Gagal terhubung ke server backend (port 4000).",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getAlertStyle = (variant) => {
    if (variant === "danger") {
      return {
        backgroundColor: "rgba(220, 53, 69, 0.2)",
        border: "1px solid rgba(248, 113, 113, 0.55)",
        color: "#fecaca",
      };
    }
    if (variant === "success") {
      return {
        backgroundColor: "rgba(25, 135, 84, 0.2)",
        border: "1px solid rgba(74, 222, 128, 0.55)",
        color: "#bbf7d0",
      };
    }
    return {
      backgroundColor: "rgba(243, 156, 18, 0.18)",
      border: "1px solid rgba(243, 156, 18, 0.55)",
      color: "#fde68a",
    };
  };

  return (
    <div
      id="auth"
      style={{
        minHeight: "100vh",
        width: "100%",
        margin: 0,
        padding: "48px 24px",
        display: "flex",
        alignItems: "center",
        backgroundImage: `url('/assets/images/background/auth_new.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        backgroundColor: "#0f192d",
        fontFamily: "system-ui, -apple-system, sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1140px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "450px",
            minHeight: "500px",
            borderRadius: "20px",
            backgroundColor: "rgba(15, 25, 45, 0.6)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 185, 50, 0.3)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            color: "#ffffff",
            padding: "36px 32px 72px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            {!logoError ? (
              <img
                src="/assets/images/logo_pindad.png"
                alt="Logo"
                onError={() => setLogoError(true)}
                style={{
                  maxHeight: "100px",
                  maxWidth: "80%",
                  marginBottom: "16px",
                  filter: "drop-shadow(0 0 10px rgba(255,255,255,0.5))",
                }}
              />
            ) : (
              <div
                style={{
                  fontSize: "22px",
                  fontWeight: 800,
                  letterSpacing: "1.5px",
                  color: "#f39c12",
                  marginBottom: "12px",
                }}
              >
                PAMAPPS
              </div>
            )}
            <h3 style={{ margin: 0, fontSize: "24px", fontWeight: 600, color: "#ffffff" }}>
              Login
            </h3>
          </div>

          <form onSubmit={handleSubmit} autoComplete="on">
            <div style={{ marginBottom: "18px" }}>
              <label
                htmlFor="npp"
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  color: "#ffffff",
                }}
              >
                Username / Npp
              </label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "12px",
                    color: "#f39c12",
                    pointerEvents: "none",
                    fontSize: "15px",
                  }}
                >
                  👤
                </span>
                <input
                  id="npp"
                  name="npp"
                  type="text"
                  maxLength={100}
                  autoComplete="username"
                  required
                  value={npp}
                  onChange={(e) => setNpp(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px 10px 38px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    color: "#ffffff",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <label
                htmlFor="password"
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  color: "#ffffff",
                }}
              >
                Password
              </label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "12px",
                    color: "#f39c12",
                    pointerEvents: "none",
                    fontSize: "15px",
                  }}
                >
                  🔒
                </span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  maxLength={200}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px 10px 38px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    color: "#ffffff",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {alertData && (
              <div
                role="alert"
                style={{
                  ...getAlertStyle(alertData.variant),
                  padding: "10px 14px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  marginBottom: "16px",
                  lineHeight: 1.45,
                }}
              >
                <strong>{alertData.judul}</strong> {alertData.isi}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              aria-label="Masuk"
              title="Masuk"
              style={{
                position: "absolute",
                bottom: "25px",
                right: "-35px",
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #f39c12, #e67e22)",
                border: "2px solid rgba(255, 255, 255, 0.2)",
                color: "#ffffff",
                fontSize: "24px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 15px rgba(243, 156, 18, 0.5)",
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.75 : 1,
                padding: 0,
              }}
            >
              {isLoading ? "…" : "➔"}
            </button>
          </form>

          <div
            style={{
              position: "absolute",
              left: "32px",
              bottom: "20px",
              fontSize: "12px",
              color: "rgba(255, 255, 255, 0.65)",
            }}
          >
            PAMApps &copy; {new Date().getFullYear()}
          </div>
        </div>
      </div>
    </div>
  );
}
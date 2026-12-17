import { useState, useEffect } from "react";
import {
  Clock,
  Home,
  CheckSquare,
  Calendar,
  CreditCard,
  BookOpen,
  Monitor,
  Briefcase,
  Smartphone,
  DollarSign,
  LogOut,
  Settings,
  ChevronDown,
} from "lucide-react";
import "./SidebarPAM.css";

export default function SidebarPAM({ onLogout, isOpen = true, onNavigate, currentPage }) {
  const [selectedMenu, setSelectedMenu] = useState("dasbor");
  const activeMenu = currentPage || selectedMenu;
  const [isRegistrasiOpen, setIsRegistrasiOpen] = useState(true);
  const [timeString, setTimeString] = useState("");
  const [timePeriod, setTimePeriod] = useState("");

  function selectMenu(menu) {
    setSelectedMenu(menu);
    onNavigate?.(menu);
  }
  // Update jam real-time WIB
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = Number(
        new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          hourCycle: "h23",
          timeZone: "Asia/Jakarta",
        }).format(now)
      );
      const formattedTime = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      })
        .format(now)
        .replace(/\./g, ":");

      setTimeString(formattedTime);

      if (hours >= 4 && hours < 11) setTimePeriod("PAGI HARI");
      else if (hours >= 11 && hours < 15) setTimePeriod("SIANG HARI");
      else if (hours >= 15 && hours < 18) setTimePeriod("SORE HARI");
      else setTimePeriod("MALAM HARI");
    };

    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") updateClock();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const registrasiSubmenus = [
    { id: "reg-laptop", label: "Registrasi Laptop", icon: Monitor },
    { id: "reg-prakerin", label: "Registrasi Prakerin", icon: BookOpen },
    { id: "reg-rekanan", label: "Registrasi Rekanan", icon: BookOpen },
    { id: "master-instansi", label: "Master Instansi / PT", icon: Briefcase },
    { id: "reg-kopkar", label: "Registrasi KOPKAR", icon: BookOpen },
    { id: "reg-ish", label: "Registrasi PT ISH", icon: BookOpen },
    { id: "reg-pil", label: "Registrasi PT PIL", icon: BookOpen },
    { id: "reg-pas", label: "Registrasi PT PAS", icon: BookOpen },
    { id: "reg-ycb", label: "Registrasi YCB", icon: BookOpen },
    { id: "reg-bdp", label: "Registrasi PT BDP", icon: BookOpen },
    { id: "reg-pbk", label: "Registrasi PBK", icon: BookOpen },
    { id: "reg-dapen", label: "Registrasi DAPEN", icon: BookOpen },
    { id: "reg-trainee", label: "Trainee Registrasi", icon: BookOpen },
  ];

  return (
    <aside className={`sidebar-pam ${isOpen ? "" : "sidebar-pam--closed"}`}>
      {/* Overlay tipis agar teks tetap tajam di atas pattern */}
      <div className="sidebar-pam__overlay" />

      {/* Konten Utama Sidebar */}
      <div className="sidebar-pam__content">
        {/* Header Logo PINDAD */}
        <div className="sidebar-pam__brand">
          <img
            src="/assets/images/logo_pindad_new.png"
            alt="Logo PINDAD"
            className="sidebar-pam__logo"
          />
          <h1 className="sidebar-pam__title">
            PINDAD
          </h1>
          <p className="sidebar-pam__subtitle">
            Aplikasi PAM
          </p>
        </div>

        {/* Widget Jam Digital */}
        <div className="sidebar-pam__clock-widget">
          <div className="sidebar-pam__clock">
            <div className="sidebar-pam__clock-icon">
              <Clock aria-hidden="true" />
            </div>
            <div className="sidebar-pam__clock-copy">
              <span className="sidebar-pam__time-period">{timePeriod}</span>
              <span className="sidebar-pam__time">{timeString} WIB</span>
            </div>
          </div>
        </div>

        {/* Area Menu yang Bisa Di-scroll */}
        <div className="sidebar-pam__menu-scroll">
          {/* SECTION: MENU NAVIGASI */}
          <div className="sidebar-pam__section">
            <p className="sidebar-pam__section-title">MENU NAVIGASI</p>
            <nav className="sidebar-pam__nav">
              <button
                type="button"
                onClick={() => selectMenu("dasbor")}
                className={`sidebar-pam__button ${
                  activeMenu === "dasbor" ? "sidebar-pam__button--active" : ""
                }`}
              >
                <Home aria-hidden="true" />
                <span>Dasbor</span>
              </button>

              <button
                type="button"
                onClick={() => selectMenu("validasi-absensi")}
                className={`sidebar-pam__button ${
                  activeMenu === "validasi-absensi" ? "sidebar-pam__button--active" : ""
                }`}
              >
                <CheckSquare aria-hidden="true" />
                <span>Validasi Absensi</span>
              </button>

              <button
                type="button"
                onClick={() => selectMenu("jadwal-wawancara")}
                className={`sidebar-pam__button ${
                  activeMenu === "jadwal-wawancara" ? "sidebar-pam__button--active" : ""
                }`}
              >
                <Calendar aria-hidden="true" />
                <span>Jadwal Wawancara</span>
              </button>

              <button
                type="button"
                onClick={() => selectMenu("tanda-pengenal")}
                className={`sidebar-pam__button ${
                  activeMenu === "tanda-pengenal" ? "sidebar-pam__button--active" : ""
                }`}
              >
                <CreditCard aria-hidden="true" />
                <span>Tanda Pengenal</span>
              </button>
            </nav>
          </div>

          {/* SECTION: MENU REGISTRASI */}
          <div className="sidebar-pam__section">
            <p className="sidebar-pam__section-title">MENU REGISTRASI</p>
            <button
              type="button"
              onClick={() => setIsRegistrasiOpen(!isRegistrasiOpen)}
              className={`sidebar-pam__button sidebar-pam__registration-toggle ${
                isRegistrasiOpen ? "sidebar-pam__button--active" : ""
              }`}
            >
              <span className="sidebar-pam__button-label">
                <BookOpen aria-hidden="true" />
                <span>Registrasi</span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`sidebar-pam__chevron ${
                  isRegistrasiOpen ? "" : "sidebar-pam__chevron--closed"
                }`}
              />
            </button>

            {isRegistrasiOpen && (
              <div className="sidebar-pam__submenu-list">
                {registrasiSubmenus.map((item) => {
                  const IconComponent = item.icon;
                  const isSubActive = activeMenu === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => selectMenu(item.id)}
                      className={`sidebar-pam__submenu-button ${
                        isSubActive ? "sidebar-pam__submenu-button--active" : ""
                      }`}
                    >
                      <IconComponent aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION: MENU LAPORAN */}
          <div className="sidebar-pam__section">
            <p className="sidebar-pam__section-title">MENU LAPORAN</p>
            <button
              type="button"
              onClick={() => selectMenu("unduh-laporan")}
              className={`sidebar-pam__button ${
                activeMenu === "unduh-laporan" ? "sidebar-pam__button--active" : ""
              }`}
            >
              <Smartphone aria-hidden="true" />
              <span>Unduh Laporan</span>
            </button>
          </div>

          {/* SECTION: KASIR PERS */}
          <div className="sidebar-pam__section">
            <p className="sidebar-pam__section-title">KASIR PERS</p>
            <button
              type="button"
              onClick={() => selectMenu("buku-tunai")}
              className={`sidebar-pam__button ${
                activeMenu === "buku-tunai" ? "sidebar-pam__button--active" : ""
              }`}
            >
              <DollarSign aria-hidden="true" />
              <span>Buku Tunai</span>
            </button>
          </div>
        </div>

        {/* Footer: Tombol Keluar & Pengaturan */}
        <div className="sidebar-pam__footer">
          <button
            type="button"
            onClick={onLogout}
            className="sidebar-pam__logout"
          >
            <LogOut aria-hidden="true" />
            <span>Keluar</span>
          </button>

          <button
            type="button"
            title="Pengaturan"
            aria-label="Pengaturan"
            onClick={() => console.log("Pengaturan diklik")}
            className="sidebar-pam__settings"
          >
            <Settings aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
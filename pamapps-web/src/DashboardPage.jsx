import { useEffect, useMemo, useState } from "react";

const NAV_MENU = [
  { id: "dasbor", label: "Dasbor", section: "MENU NAVIGASI", icon: "▦" },
  { id: "validasi-absensi", label: "Validasi Absensi", section: "MENU NAVIGASI", icon: "☑" },
  { id: "jadwal-wawancara", label: "Jadwal Wawancara", section: "MENU NAVIGASI", icon: "▣" },
  { id: "tanda-pengenal", label: "Tanda Pengenal", section: "MENU NAVIGASI", icon: "▤" },
  { id: "registrasi", label: "Registrasi", section: "MENU REGISTRASI", icon: "♧", hasSubmenu: true },
  { id: "registrasi-rekanan", label: "Registrasi Rekanan", section: "MENU REGISTRASI", icon: "♙" },
  { id: "master-instansi", label: "Master Instansi / PT", section: "MENU REGISTRASI", icon: "▤" },
  { id: "registrasi-kopkar", label: "Registrasi KOPKAR", section: "MENU REGISTRASI", icon: "▤" },
  { id: "registrasi-pt-ish", label: "Registrasi PT ISH", section: "MENU REGISTRASI", icon: "▤" },
  { id: "registrasi-pt-pil", label: "Registrasi PT PIL", section: "MENU REGISTRASI", icon: "▤" },
  { id: "laporan-validasi", label: "Laporan Validasi", section: "MENU LAPORAN", icon: "▤" },
];

const FILTER_TABS = [
  { id: "keseluruhan", label: "KESELURUHAN" },
  { id: "divisi-bulan", label: "OLEH DIVISI PER BULAN" },
  { id: "divisi-tahun", label: "OLEH DIVISI PER TAHUN" },
  { id: "validasi-terbanyak", label: "VALIDASI TERBANYAK" },
];

const CHART_DATA_BY_FILTER = {
  keseluruhan: {
    title: "Data Koreksi Kehadiran",
    data: [
      { label: "Januari", value: 65, color: "#ff1010" },
      { label: "Februari", value: 48, color: "#123cff" },
      { label: "Maret", value: 40, color: "#00dfe4" },
      { label: "April", value: 75, color: "#00e51d" },
      { label: "Mei", value: 44, color: "#f2f500" },
      { label: "Juni", value: 38, color: "#00dfa0" },
      { label: "Juli", value: 22, color: "#d000ed" },
      { label: "Agustus", value: 0, color: "#ff7c42" },
      { label: "September", value: 0, color: "#1687ff" },
      { label: "Oktober", value: 0, color: "#f04b9b" },
      { label: "November", value: 0, color: "#a3a22c" },
      { label: "Desember", value: 0, color: "#00c5a6" },
    ],
  },
  "divisi-bulan": {
    title: "Rekap Validasi per Divisi (Bulan Berjalan)",
    data: [
      { label: "JT - Senjata", value: 54, color: "#4824d6" },
      { label: "MI - Manufaktur", value: 62, color: "#4824d6" },
      { label: "HC - SDM", value: 40, color: "#4824d6" },
      { label: "MO - Pemeliharaan", value: 48, color: "#4824d6" },
    ],
  },
  "divisi-tahun": {
    title: "Rekap Validasi per Divisi Tahun",
    data: [
      { label: "JT - Senjata", value: 90, color: "#4824d6" },
      { label: "MI - Manufaktur", value: 85, color: "#4824d6" },
      { label: "RP - Rantai Pasok", value: 72, color: "#4824d6" },
      { label: "MU - Munisi", value: 78, color: "#4824d6" },
    ],
  },
  "validasi-terbanyak": {
    title: "Top Validasi Kehadiran",
    data: [
      { label: "Divisi Manufaktur", value: 96, color: "#4824d6" },
      { label: "Divisi Senjata", value: 88, color: "#4824d6" },
      { label: "Divisi Munisi", value: 76, color: "#4824d6" },
      { label: "Divisi Rantai Pasok", value: 65, color: "#4824d6" },
    ],
  },
};

const REGISTRATION_DATA = [
  { label: "2022", value: 500, color: "#aaa139" },
  { label: "2023", value: 1050, color: "#d7cceb", stroke: "#78b4ff" },
  { label: "2024", value: 1250, color: "#12bfae" },
  { label: "2025", value: 1450, color: "#604522" },
  { label: "2026", value: 650, color: "#c5dada", stroke: "#78b4ff" },
];

function formatClock(date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}.${mm}.${ss}`;
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 11a3 3 0 1 0-2.8-4 4.8 4.8 0 0 1 0 8A3 3 0 0 0 16 11ZM8 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0 2c-3 0-6 1.5-6 3.5V20h12v-2.5C14 15.5 11 14 8 14Zm8.2.1a5.1 5.1 0 0 1 2.8 4V20h3v-2c0-1.9-2.4-3.4-5.8-3.9Z"
      />
    </svg>
  );
}

function BarChart({ data, maxValue, ticks, label }) {
  const left = 44;
  const right = 792;
  const top = 10;
  const bottom = 126;
  const graphHeight = bottom - top;
  const slotWidth = (right - left) / data.length;
  const barWidth = Math.min(42, slotWidth * 0.58);

  return (
    <svg
      className="pam-chart-svg"
      viewBox="0 0 800 166"
      role="img"
      aria-label={label}
    >
      {ticks.map((tick) => {
        const y = bottom - (tick / maxValue) * graphHeight;
        return (
          <g key={tick}>
            <line x1={left} y1={y} x2={right} y2={y} stroke="#e8e8e8" strokeWidth="1" />
            <text x={left - 8} y={y + 3} textAnchor="end" className="pam-chart-axis-label">
              {tick}
            </text>
          </g>
        );
      })}
      {data.map((item, index) => {
        const barHeight = (Math.min(item.value, maxValue) / maxValue) * graphHeight;
        const x = left + index * slotWidth + (slotWidth - barWidth) / 2;
        const y = bottom - barHeight;
        return (
          <g key={item.label}>
            {item.value > 0 && (
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="5"
                fill={item.color}
                stroke={item.stroke || "none"}
                strokeWidth={item.stroke ? "1" : "0"}
              />
            )}
            <text
              x={x + barWidth / 2}
              y="145"
              textAnchor="middle"
              className="pam-chart-category-label"
            >
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function StatCard({ label, value }) {
  return (
    <article className="pam-stat-card">
      <div className="pam-stat-icon">
        <PeopleIcon />
      </div>
      <div className="pam-stat-copy">
        <div className="pam-stat-label">{label}</div>
        <div className="pam-stat-value">{value}</div>
      </div>
    </article>
  );
}

export default function DashboardPage({ user, onLogout }) {
  const [activeMenu, setActiveMenu] = useState("dasbor");
  const [activeFilter, setActiveFilter] = useState("keseluruhan");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [stats, setStats] = useState({
    validasiHariIni: 0,
    validasiBulanIni: 0,
    validasiTahunIni: 371,
    registrasiPkl: 0,
    registrasiRekanan: 0,
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadDashboardStats() {
      try {
        const response = await fetch("http://localhost:4000/api/dashboard/summary");
        if (!response.ok) return;
        const data = await response.json();
        if (!ignore && data && typeof data === "object") {
          setStats((previous) => ({
            validasiHariIni: data.validasiHariIni ?? previous.validasiHariIni,
            validasiBulanIni: data.validasiBulanIni ?? previous.validasiBulanIni,
            validasiTahunIni: data.validasiTahunIni ?? previous.validasiTahunIni,
            registrasiPkl: data.registrasiPkl ?? previous.registrasiPkl,
            registrasiRekanan: data.registrasiRekanan ?? previous.registrasiRekanan,
          }));
        }
      } catch {
        // Dashboard tetap dapat dibuka saat endpoint ringkasan belum tersedia.
      }
    }

    loadDashboardStats();
    return () => {
      ignore = true;
    };
  }, []);

  const groupedSections = useMemo(() => {
    const order = ["MENU NAVIGASI", "MENU REGISTRASI", "MENU LAPORAN"];
    return order.map((sectionName) => ({
      sectionName,
      items: NAV_MENU.filter((item) => item.section === sectionName),
    }));
  }, []);

  const displayName = user?.nama || user?.username || "Staf Pampers & Dok";
  const yearLabel = now.getFullYear();
  const monthLabel = now
    .toLocaleDateString("id-ID", { month: "long", year: "numeric" })
    .toUpperCase();
  const activeChart = CHART_DATA_BY_FILTER[activeFilter] || CHART_DATA_BY_FILTER.keseluruhan;
  const chartData = activeFilter === "keseluruhan"
    ? activeChart.data
    : activeChart.data.map((item) => ({ ...item, color: "#4923d2" }));

  return (
    <>
      <style>{`
        .pam-dash-shell {
          height: 100vh;
          height: 100dvh;
          min-height: 0;
          display: flex;
          overflow: hidden;
          background: #f5f7fb;
          color: #23334d;
          font-family: "Google Sans Flex", Arial, Helvetica, sans-serif;
        }
        .pam-sidebar {
          width: clamp(136px, 15.2vw, 220px);
          height: 100vh;
          height: 100dvh;
          min-height: 0;
          flex: 0 0 clamp(136px, 15.2vw, 220px);
          padding: 9px 7px 7px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          background-color: #f7f8fa;
          background-image: url("/assets/images/background/auth.jpg");
          background-position: center top;
          background-repeat: repeat-y;
          background-size: 280px auto;
          border-right: 1px solid #e8ebf0;
          transition: transform 0.2s ease;
        }
        .pam-sidebar > div,
        .pam-logout-btn {
          flex-shrink: 0;
        }
        .pam-sidebar.collapsed {
          display: none;
        }
        .pam-brand {
          min-height: 101px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3px 4px 5px;
        }
        .pam-brand-logo {
          display: block;
          width: min(100%, 132px);
          height: 75px;
          object-fit: contain;
        }
        .pam-brand-caption {
          margin-top: 3px;
          color: #10152b;
          font-size: 10px;
          font-weight: 700;
          line-height: 1;
        }
        .pam-clock-box {
          position: relative;
          height: 45px;
          margin: 4px -1px 5px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 12px;
          background: rgba(224, 222, 230, 0.9);
          color: #262333;
          font-family: "Courier New", monospace;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.2px;
        }
        .pam-clock-icon {
          position: absolute;
          left: 12px;
          width: 27px;
          height: 27px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 5px;
          background: #4723d0;
          color: #fff;
          font-family: Arial, sans-serif;
          font-size: 17px;
          line-height: 1;
        }
        .pam-section-title {
          margin: 7px 8px 4px 12px;
          color: #60677a;
          font-size: 8px;
          font-weight: 400;
          line-height: 1.3;
          text-transform: uppercase;
        }
        .pam-nav-btn {
          width: calc(100% - 7px);
          min-height: 22px;
          margin: 0 0 2px 7px;
          padding: 4px 7px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          border: 0;
          border-radius: 999px;
          background: transparent;
          color: #33415b;
          cursor: pointer;
          font: inherit;
          font-size: 9px;
          line-height: 1.2;
          text-align: left;
          transition: background-color 0.15s ease, color 0.15s ease;
        }
        .pam-nav-label {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
        }
        .pam-nav-icon {
          width: 11px;
          flex: 0 0 11px;
          color: #566079;
          font-size: 9px;
          text-align: center;
        }
        .pam-nav-btn:hover {
          background: rgba(255, 255, 255, 0.76);
        }
        .pam-nav-btn.active {
          background: #4520ce;
          color: #fff;
          font-weight: 700;
        }
        .pam-nav-btn.active .pam-nav-icon {
          color: #fff;
        }
        .pam-logout-btn {
          width: calc(100% - 7px);
          min-height: 24px;
          margin-left: 7px;
          padding: 4px 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 0;
          border-radius: 999px;
          background: #ff603e;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 9px;
          font-weight: 700;
        }
        .pam-logout-btn:hover {
          background: #ee4d2d;
        }
        .pam-main-col {
          height: 100vh;
          height: 100dvh;
          min-width: 0;
          min-height: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          overscroll-behavior: contain;
        }
        .pam-topbar {
          position: sticky;
          top: 0;
          z-index: 2;
          height: 47px;
          flex: 0 0 47px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #fff;
          border-bottom: 1px solid #edf0f5;
        }
        .pam-menu-toggle {
          width: 28px;
          height: 28px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          background: transparent;
          color: #778092;
          cursor: pointer;
          font-size: 15px;
        }
        .pam-user-pill {
          max-width: min(320px, 60%);
          min-height: 27px;
          padding: 3px 9px;
          display: flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #dfe2ea;
          border-radius: 999px;
          background: #fff;
          color: #293650;
          font-size: 9px;
          white-space: nowrap;
        }
        .pam-user-avatar {
          width: 17px;
          height: 17px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #d8d0f5;
          border-radius: 50%;
          color: #4924d3;
          font-size: 9px;
        }
        .pam-user-name {
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pam-user-chevron {
          margin-left: 5px;
          color: #6d7482;
          font-size: 9px;
        }
        .pam-content {
          width: 100%;
          padding: 10px 14px 28px;
        }
        .pam-page-title {
          margin: 0;
          color: #263a59;
          font-size: 18px;
          font-weight: 700;
          line-height: 1.35;
        }
        .pam-page-greeting {
          margin: 1px 0 10px;
          color: #68758a;
          font-size: 9px;
          line-height: 1.4;
        }
        .pam-section-heading {
          margin: 8px 0 3px;
          color: #1e3453;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.3;
        }
        .pam-grid-3,
        .pam-grid-2 {
          display: grid;
          gap: 8px;
          margin-bottom: 19px;
        }
        .pam-grid-3 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .pam-grid-2 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          margin-bottom: 20px;
        }
        .pam-stat-card {
          min-width: 0;
          min-height: 67px;
          padding: 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(27, 43, 74, 0.025);
        }
        .pam-stat-icon {
          width: 35px;
          height: 35px;
          flex: 0 0 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #4822d3;
          color: #fff;
        }
        .pam-stat-icon svg {
          width: 19px;
          height: 19px;
        }
        .pam-stat-copy {
          min-width: 0;
        }
        .pam-stat-label {
          overflow: hidden;
          color: #657187;
          font-size: 7px;
          font-weight: 400;
          line-height: 1.35;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pam-stat-value {
          margin-top: 2px;
          color: #233652;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.15;
        }
        .pam-chart-section-title {
          margin: 0 0 7px;
          color: #1d3454;
          font-size: 10px;
          font-weight: 700;
          line-height: 1.4;
        }
        .pam-chart-box {
          margin-bottom: 13px;
          padding: 10px 12px 8px;
          overflow: hidden;
          border-radius: 12px;
          background: #fff;
        }
        .pam-filter-row {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-bottom: 9px;
        }
        .pam-filter-btn {
          min-height: 25px;
          padding: 5px 14px;
          border: 0;
          border-radius: 999px;
          background: #4822d3;
          box-shadow: 0 2px 4px rgba(55, 30, 170, 0.18);
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 8px;
          font-weight: 700;
          white-space: nowrap;
        }
        .pam-filter-btn:not(.active) {
          background: #4924d3;
        }
        .pam-filter-btn:focus-visible,
        .pam-nav-btn:focus-visible,
        .pam-menu-toggle:focus-visible,
        .pam-logout-btn:focus-visible {
          outline: 2px solid #8972e8;
          outline-offset: 2px;
        }
        .pam-chart-title {
          margin: 1px 0 4px;
          color: #2e3b50;
          font-size: 9px;
          line-height: 1.3;
          text-align: center;
        }
        .pam-chart-legend {
          min-height: 17px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #6a6d77;
          font-size: 8px;
        }
        .pam-chart-legend-swatch {
          width: 14px;
          height: 7px;
          background: #d000ed;
        }
        .pam-registration-legend {
          background: linear-gradient(90deg, #aaa139, #12bfae);
        }
        .pam-chart-svg {
          width: 100%;
          height: auto;
          display: block;
          overflow: visible;
        }
        .pam-chart-axis-label,
        .pam-chart-category-label {
          fill: #73777f;
          font-family: "Google Sans Flex", Arial, Helvetica, sans-serif;
          font-size: 8px;
        }
        @media (max-width: 760px) {
          .pam-sidebar {
            position: fixed;
            z-index: 5;
            top: 0;
            bottom: 0;
            left: 0;
            width: 210px;
            min-height: 100vh;
            flex-basis: 210px;
            box-shadow: 4px 0 18px rgba(25, 36, 57, 0.12);
          }
          .pam-sidebar.collapsed {
            display: flex;
            transform: translateX(-105%);
          }
          .pam-topbar {
            padding-left: 9px;
          }
          .pam-content {
            padding: 12px 10px 24px;
          }
          .pam-grid-3 {
            grid-template-columns: 1fr;
          }
          .pam-grid-2 {
            grid-template-columns: 1fr;
          }
          .pam-stat-card {
            min-height: 58px;
          }
          .pam-stat-label {
            font-size: 9px;
          }
          .pam-section-heading {
            margin-top: 13px;
          }
          .pam-filter-row {
            gap: 5px;
          }
          .pam-filter-btn {
            padding-right: 9px;
            padding-left: 9px;
            font-size: 7px;
          }
          .pam-chart-category-label {
            font-size: 7px;
          }
        }
        @media (max-width: 420px) {
          .pam-chart-box {
            padding-right: 6px;
            padding-left: 6px;
          }
          .pam-chart-category-label {
            font-size: 6px;
          }
        }
      `}</style>

      <div className="pam-dash-shell">
        <aside className={`pam-sidebar ${sidebarOpen ? "" : "collapsed"}`}>
          <div>
            <div className="pam-brand">
              <img
                className="pam-brand-logo"
                src="/assets/images/logo_pindad_new.png"
                alt="Pindad"
              />
              <div className="pam-brand-caption">Aplikasi PAM</div>
            </div>

            <div className="pam-clock-box">
              <span className="pam-clock-icon" aria-hidden="true">◷</span>
              <span>{formatClock(now)}</span>
            </div>

            {groupedSections.map((group) => (
              <div key={group.sectionName}>
                <div className="pam-section-title">{group.sectionName}</div>
                {group.items.map((item) => {
                  const isActive = activeMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMenu(item.id)}
                      className={`pam-nav-btn ${isActive ? "active" : ""}`}
                    >
                      <span className="pam-nav-label">
                        <span className="pam-nav-icon" aria-hidden="true">{item.icon}</span>
                        <span>{item.label}</span>
                      </span>
                      {item.hasSubmenu && <span aria-hidden="true">⌄</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <button type="button" onClick={onLogout} className="pam-logout-btn">
            <span aria-hidden="true">⇥</span>
            <span>Keluar</span>
          </button>
        </aside>

        <div className="pam-main-col">
          <header className="pam-topbar">
            <button
              type="button"
              onClick={() => setSidebarOpen((previous) => !previous)}
              aria-label="Buka atau tutup menu"
              className="pam-menu-toggle"
            >
              ☰
            </button>
            <div className="pam-user-pill" title={`Halo, ${displayName}`}>
              <span className="pam-user-avatar" aria-hidden="true">♙</span>
              <span className="pam-user-name">Halo, {displayName}</span>
              <span className="pam-user-chevron" aria-hidden="true">⌄</span>
            </div>
          </header>

          <main className="pam-content">
            <h1 className="pam-page-title">Dasbor</h1>
            <p className="pam-page-greeting">Selamat Datang {displayName}</p>

            <h2 className="pam-section-heading">VALIDASI</h2>
            <div className="pam-grid-3">
              <StatCard label="VALIDASI HARI INI" value={stats.validasiHariIni} />
              <StatCard label={`BERLAKU BULAN ${monthLabel}`} value={stats.validasiBulanIni} />
              <StatCard label={`BERLAKU TAHUN ${yearLabel}`} value={stats.validasiTahunIni} />
            </div>

            <h2 className="pam-section-heading">REGISTRASI HARI INI</h2>
            <div className="pam-grid-2">
              <StatCard label="REGISTRASI PKL" value={stats.registrasiPkl} />
              <StatCard label="REGISTRASI REKANAN" value={stats.registrasiRekanan} />
            </div>

            <section aria-labelledby="attendance-chart-heading">
              <h2 id="attendance-chart-heading" className="pam-chart-section-title">
                GRAFIK VALIDASI ABSENSI KARYAWAN TAHUN {yearLabel}
              </h2>
              <div className="pam-chart-box">
                <div className="pam-filter-row" aria-label="Filter grafik validasi">
                  {FILTER_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`pam-filter-btn ${activeFilter === tab.id ? "active" : ""}`}
                      aria-pressed={activeFilter === tab.id}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="pam-chart-title">
                  {activeChart.title} Tahun {yearLabel}
                </div>
                <div className="pam-chart-legend">
                  <span className="pam-chart-legend-swatch" />
                  <span>Jumlah Hadir</span>
                </div>
                <BarChart
                  data={chartData}
                  maxValue={80}
                  ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80]}
                  label="Grafik jumlah validasi absensi"
                />
              </div>
            </section>

            <section aria-labelledby="registration-chart-heading">
              <h2 id="registration-chart-heading" className="pam-chart-section-title">
                GRAFIK REGISTRASI PRAKERIN PER TAHUN
              </h2>
              <div className="pam-chart-box">
                <div className="pam-chart-legend">
                  <span className="pam-chart-legend-swatch pam-registration-legend" />
                  <span>Jumlah Registrasi</span>
                </div>
                <BarChart
                  data={REGISTRATION_DATA}
                  maxValue={1600}
                  ticks={[0, 200, 400, 600, 800, 1000, 1200, 1400, 1600]}
                  label="Grafik jumlah registrasi prakerin per tahun"
                />
              </div>
            </section>
          </main>
        </div>
      </div>
    </>
  );
}

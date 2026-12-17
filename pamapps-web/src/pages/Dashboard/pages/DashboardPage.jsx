import { useEffect, useState } from "react";
import SidebarPAM from "../../../components/SidebarPAM";
import AttendanceValidationPage from "./AttendanceValidationPage";

const FILTER_TABS = [
  { id: "keseluruhan", label: "KESELURUHAN" },
  { id: "divisi-bulan", label: "OLEH DIVISI PER BULAN" },
  { id: "divisi-tahun", label: "OLEH DIVISI PER TAHUN" },
  { id: "validasi-terbanyak", label: "VALIDASI TERBANYAK" },
];

const CHART_TITLES = {
  keseluruhan: "Data Koreksi Kehadiran",
  "divisi-bulan": "Rekap Validasi per Divisi (Bulan Berjalan)",
  "divisi-tahun": "Rekap Validasi per Divisi Tahun",
  "validasi-terbanyak": "Top Validasi Kehadiran",
};

const VALIDATION_COLORS = [
  "#ff1010", "#123cff", "#00dfe4", "#00e51d", "#f2f500", "#00dfa0",
  "#d000ed", "#ff7c42", "#1687ff", "#f04b9b", "#a3a22c", "#00c5a6",
];
const REGISTRATION_COLORS = ["#aaa139", "#d7cceb", "#12bfae", "#604522", "#c5dada"];

function mapChartData(items, colors) {
  if (!Array.isArray(items)) {
    throw new Error("Format data grafik dari server tidak valid.");
  }

  return items.map((item, index) => {
    const value = Number(item?.value);
    if (!item || typeof item.label !== "string" || !Number.isFinite(value) || value < 0) {
      throw new Error("Format data grafik dari server tidak valid.");
    }

    return {
      label: item.label,
      value,
      color: colors[index % colors.length],
    };
  });
}

function getChartScale(data, baseMaxValue, baseStep) {
  const maximum = Math.max(0, ...data.map((item) => item.value));
  if (maximum <= baseMaxValue) {
    return {
      maxValue: baseMaxValue,
      ticks: Array.from({ length: baseMaxValue / baseStep + 1 }, (_, index) => index * baseStep),
    };
  }

  const magnitude = 10 ** Math.floor(Math.log10(maximum / 8));
  const normalizedStep = maximum / 8 / magnitude;
  const step = (normalizedStep <= 1 ? 1 : normalizedStep <= 2 ? 2 : normalizedStep <= 5 ? 5 : 10) * magnitude;
  const maxValue = Math.ceil(maximum / step) * step;

  return {
    maxValue,
    ticks: Array.from({ length: Math.round(maxValue / step) + 1 }, (_, index) => index * step),
  };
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

function BarChart({ data, maxValue, ticks, label, compactLabels = false }) {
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
        const categoryLabel = compactLabels && item.label.length > 7
          ? `${item.label.slice(0, 6)}…`
          : item.label;
        return (
          <g key={item.label}>
            <title>{`${item.label}: ${item.value}`}</title>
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
              style={compactLabels ? { fontSize: data.length > 12 ? "5px" : "6px" } : undefined}
            >
              {categoryLabel}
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
  const [activeFilter, setActiveFilter] = useState("keseluruhan");
  const [activePage, setActivePage] = useState("dasbor");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [stats, setStats] = useState(null);
  const [validationChart, setValidationChart] = useState([]);
  const [registrationChart, setRegistrationChart] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const yearLabel = now.getFullYear();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadDashboardData() {
      setDashboardLoading(true);
      setDashboardError("");
      setValidationChart([]);
      setRegistrationChart([]);

      try {
        const params = new URLSearchParams({ filter: activeFilter, tahun: String(yearLabel) });
        const response = await fetch(`http://localhost:4000/api/dashboard/summary?${params}`);
        if (!response.ok) {
          throw new Error(`Gagal memuat data dasbor (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (!data || typeof data !== "object" || !data.charts) {
          throw new Error("Format data dasbor dari server tidak valid.");
        }

        const statsData = {
          validasiHariIni: Number(data.validasiHariIni),
          validasiBulanIni: Number(data.validasiBulanIni),
          validasiTahunIni: Number(data.validasiTahunIni),
          registrasiPkl: Number(data.registrasiPkl),
          registrasiRekanan: Number(data.registrasiRekanan),
        };
        if (Object.values(statsData).some((value) => !Number.isFinite(value) || value < 0)) {
          throw new Error("Format ringkasan dasbor dari server tidak valid.");
        }

        const validationData = mapChartData(data.charts.validasi, VALIDATION_COLORS);
        const registrationData = mapChartData(data.charts.registrasiPkl, REGISTRATION_COLORS);

        if (!ignore) {
          setStats(statsData);
          setValidationChart(validationData);
          setRegistrationChart(registrationData);
        }
      } catch (error) {
        if (!ignore) {
          setDashboardError(error instanceof Error ? error.message : "Gagal memuat data dasbor.");
        }
      } finally {
        if (!ignore) setDashboardLoading(false);
      }
    }

    loadDashboardData();
    return () => {
      ignore = true;
    };
  }, [activeFilter, yearLabel]);

  const displayName = user?.nama || user?.username || "Staf Pampers & Dok";
  const monthLabel = now
    .toLocaleDateString("id-ID", { month: "long", year: "numeric" })
    .toUpperCase();
  const activeChartTitle = CHART_TITLES[activeFilter] || CHART_TITLES.keseluruhan;
  const chartData = activeFilter === "keseluruhan"
    ? validationChart
    : validationChart.map((item) => ({ ...item, color: "#4923d2" }));
  const validationScale = getChartScale(chartData, 80, 10);
  const registrationScale = getChartScale(registrationChart, 1600, 200);
  const statValue = (value) => (dashboardLoading ? "…" : value ?? "—");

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
        .pam-dashboard-message {
          margin: 0 0 10px;
          color: #68758a;
          font-size: 9px;
          text-align: center;
        }
        .pam-dashboard-message--error {
          color: #b42318;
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
        .pam-menu-toggle:focus-visible {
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
        <SidebarPAM
          onLogout={onLogout}
          isOpen={sidebarOpen}
          onNavigate={setActivePage}
          currentPage={activePage}
        />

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
            <div
              className="pam-user-pill"
              title={activePage === "validasi-absensi" ? "Hail, Qisthi Iskandar H" : `Halo, ${displayName}`}
            >
              <span className="pam-user-avatar" aria-hidden="true">
                {activePage === "validasi-absensi" ? "QH" : "♙"}
              </span>
              <span className="pam-user-name">
                {activePage === "validasi-absensi" ? "Hail, Qisthi Iskandar H" : `Halo, ${displayName}`}
              </span>
              <span className="pam-user-chevron" aria-hidden="true">⌄</span>
            </div>
          </header>

          <main className="pam-content">
            {activePage === "validasi-absensi" ? (
              <AttendanceValidationPage onNavigate={setActivePage} />
            ) : (
              <>
            <h1 className="pam-page-title">Dasbor</h1>
            <p className="pam-page-greeting">Selamat Datang {displayName}</p>
            {dashboardError && (
              <p className="pam-dashboard-message pam-dashboard-message--error" role="alert">
                {dashboardError}
              </p>
            )}

            <h2 className="pam-section-heading">VALIDASI</h2>
            <div className="pam-grid-3">
              <StatCard label="VALIDASI HARI INI" value={statValue(stats?.validasiHariIni)} />
              <StatCard label={`BERLAKU BULAN ${monthLabel}`} value={statValue(stats?.validasiBulanIni)} />
              <StatCard label={`BERLAKU TAHUN ${yearLabel}`} value={statValue(stats?.validasiTahunIni)} />
            </div>

            <h2 className="pam-section-heading">REGISTRASI HARI INI</h2>
            <div className="pam-grid-2">
              <StatCard label="REGISTRASI PKL" value={statValue(stats?.registrasiPkl)} />
              <StatCard label="REGISTRASI REKANAN" value={statValue(stats?.registrasiRekanan)} />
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
                  {activeChartTitle} Tahun {yearLabel}
                </div>
                <div className="pam-chart-legend">
                  <span className="pam-chart-legend-swatch" />
                  <span>Jumlah Hadir</span>
                </div>
                {dashboardLoading ? (
                  <p className="pam-dashboard-message" role="status">Memuat grafik validasi...</p>
                ) : chartData.length === 0 ? (
                  <p className="pam-dashboard-message">Belum ada data validasi untuk filter ini.</p>
                ) : (
                  <BarChart
                    data={chartData}
                    maxValue={validationScale.maxValue}
                    ticks={validationScale.ticks}
                    label="Grafik jumlah validasi absensi"
                    compactLabels={activeFilter !== "keseluruhan"}
                  />
                )}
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
                {dashboardLoading ? (
                  <p className="pam-dashboard-message" role="status">Memuat grafik registrasi...</p>
                ) : registrationChart.length === 0 ? (
                  <p className="pam-dashboard-message">Belum ada data registrasi prakerin.</p>
                ) : (
                  <BarChart
                    data={registrationChart}
                    maxValue={registrationScale.maxValue}
                    ticks={registrationScale.ticks}
                    label="Grafik jumlah registrasi prakerin per tahun"
                  />
                )}
              </div>
            </section>
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}

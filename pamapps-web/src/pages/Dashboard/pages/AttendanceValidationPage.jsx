import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  History,
  UsersRound,
  X,
} from "lucide-react";
import "./AttendanceValidationPage.css";

const MOCK_TEMPLATES = [
  {
    bapPam: "BAP-001",
    tanpaSp: "Tidak",
    nama: "Andi Pratama",
    npp: "PAM001",
    divisi: "Keamanan",
    masukPulang: "Masuk",
    mulai: "07:00",
    selesai: "16:00",
    alasan: "Hadir",
    validasiKe: "1",
    ttd: "—",
  },
  {
    bapPam: "BAP-002",
    tanpaSp: "Ya",
    nama: "Dewi Anggraini",
    npp: "PAM002",
    divisi: "Administrasi",
    masukPulang: "Pulang",
    mulai: "08:00",
    selesai: "17:00",
    alasan: "Penugasan",
    validasiKe: "2",
    ttd: "—",
  },
  {
    bapPam: "BAP-003",
    tanpaSp: "Tidak",
    nama: "Budi Santoso",
    npp: "PAM003",
    divisi: "Operasional",
    masukPulang: "Masuk",
    mulai: "07:30",
    selesai: "16:30",
    alasan: "Hadir",
    validasiKe: "1",
    ttd: "—",
  },
];

const MOCK_ROWS = Array.from({ length: 12 }, (_, index) => {
  const day = String(index + 1).padStart(2, "0");
  return {
    ...MOCK_TEMPLATES[index % MOCK_TEMPLATES.length],
    no: index + 1,
    bapPam: `BAP-${String(index + 1).padStart(3, "0")}`,
    tanggal: `${day}/12/2026`,
    tanggalHadir: `${day}/12/2026`,
  };
});

const COLUMNS = [
  { key: "no", label: "Tidak" },
  { key: "tanggal", label: "Tanggal" },
  { key: "bapPam", label: "TIDAK. BAP PAM" },
  { key: "tanpaSp", label: "TANPA SP" },
  { key: "tanggalHadir", label: "Tanggal Hadir" },
  { key: "nama", label: "Nama Pribadi" },
  { key: "npp", label: "NPP" },
  { key: "divisi", label: "Divisi" },
  { key: "masukPulang", label: "Masuk/Pulang" },
  { key: "mulai", label: "Mulai" },
  { key: "selesai", label: "Selesai" },
  { key: "alasan", label: "Alasan" },
  { key: "validasiKe", label: "validasi ke(x)" },
  { key: "ttd", label: "TTD" },
];

function SummaryCard({ label, value }) {
  return (
    <article className="validation-summary-card">
      <span className="validation-summary-icon" aria-hidden="true">
        <UsersRound />
      </span>
      <span className="validation-summary-copy">
        <span className="validation-summary-label">{label}</span>
        <strong className="validation-summary-value">{value}</strong>
      </span>
    </article>
  );
}

function SortIcon({ direction }) {
  if (direction === "asc") return <ArrowUp aria-hidden="true" />;
  if (direction === "desc") return <ArrowDown aria-hidden="true" />;
  return <ArrowUpDown aria-hidden="true" />;
}

function PaginationButton({ children, disabled, onClick, label }) {
  return (
    <button
      type="button"
      className="validation-page-button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
    >
      {children}
    </button>
  );
}

export default function AttendanceValidationPage({ onNavigate }) {
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const [useMockData, setUseMockData] = useState(false);
  const [notice, setNotice] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [currentDate] = useState(() => new Date());
  const monthYear = currentDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const year = currentDate.getFullYear();

  const filteredRows = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    const matches = (useMockData ? MOCK_ROWS : []).filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLocaleLowerCase("id-ID").includes(needle),
      ),
    );

    if (!sort.key) return matches;
    return [...matches].sort((first, second) => {
      const firstValue = first[sort.key];
      const secondValue = second[sort.key];
      const comparison =
        typeof firstValue === "number" && typeof secondValue === "number"
          ? firstValue - secondValue
          : String(firstValue).localeCompare(String(secondValue), "id-ID", {
              numeric: true,
              sensitivity: "base",
            });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [query, sort, useMockData]);

  const pageCount = Math.ceil(filteredRows.length / pageSize);
  const visibleRows = filteredRows.slice(page * pageSize, (page + 1) * pageSize);
  const firstEntry = filteredRows.length === 0 ? 0 : page * pageSize + 1;
  const lastEntry = Math.min((page + 1) * pageSize, filteredRows.length);

  function changeSort(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function handleSearch(value) {
    setQuery(value);
    setPage(0);
  }

  function handlePageSize(value) {
    setPageSize(Number(value));
    setPage(0);
  }

  function toggleMockData() {
    setUseMockData((enabled) => !enabled);
    setPage(0);
    setNotice("");
  }

  return (
    <div className="validation-page">
      <div className="validation-heading-row">
        <div>
          <h1 className="validation-title">
            Validasi Absensi Bulan {monthYear}
          </h1>
          <p className="validation-subtitle">
            Kelola dan tinjau data kehadiran karyawan.
          </p>
        </div>
        <nav className="validation-breadcrumb" aria-label="Breadcrumb">
          <a
            href="#dasbor"
            onClick={(event) => {
              event.preventDefault();
              onNavigate?.("dasbor");
            }}
          >
            Dasbor
          </a>
          <ChevronRight aria-hidden="true" />
          <span aria-current="page">Buku Validasi</span>
        </nav>
      </div>

      <section className="validation-summary-grid" aria-label="Ringkasan validasi">
        <SummaryCard label="VALIDASI HARI INI" value="0" />
        <SummaryCard label={`BERLAKU ${monthYear.toUpperCase()}`} value="0" />
        <SummaryCard label={`BERLAKU TAHUN ${year}`} value="371" />
      </section>

      <div className="validation-actions">
        <button
          type="button"
          className="validation-action-button validation-action-primary"
          onClick={() =>
            setNotice(
              filteredRows.length
                ? "Permintaan validasi siap diproses."
                : "Tidak ada data absensi untuk divalidasi.",
            )
          }
        >
          <ClipboardCheck aria-hidden="true" />
          Validasi
        </button>
        <button
          type="button"
          className="validation-action-button validation-action-secondary"
          onClick={() => setHistoryOpen(true)}
        >
          <History aria-hidden="true" />
          Lihat Riwayat Validasi
        </button>
      </div>
      <div className="validation-accent-bar" aria-hidden="true" />

      {notice && (
        <div className="validation-notice" role="status">
          <span>{notice}</span>
          <button type="button" aria-label="Tutup pemberitahuan" onClick={() => setNotice("")}>
            <X aria-hidden="true" />
          </button>
        </div>
      )}

      <section className="validation-table-card" aria-label="Tabel buku validasi">
        <div className="validation-table-controls">
          <label className="validation-page-size">
            <span>Tampilkan</span>
            <select
              value={pageSize}
              onChange={(event) => handlePageSize(event.target.value)}
              aria-label="Jumlah entri per halaman"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <span>entri</span>
          </label>
          <div className="validation-table-tools">
            <button
              type="button"
              className="validation-sample-toggle"
              onClick={toggleMockData}
              aria-pressed={useMockData}
            >
              {useMockData ? "Sembunyikan contoh" : "Data contoh"}
            </button>
            <label className="validation-search">
              <span>Pencarian:</span>
              <input
                type="search"
                value={query}
                onChange={(event) => handleSearch(event.target.value)}
                aria-label="Cari data absensi"
              />
            </label>
          </div>
        </div>

        <div className="validation-table-scroll">
          <table className="validation-table">
            <thead>
              <tr>
                {COLUMNS.map(({ key, label }) => (
                  <th key={key} scope="col" aria-sort={
                    sort.key === key
                      ? sort.direction === "asc" ? "ascending" : "descending"
                      : "none"
                  }>
                    <button
                      type="button"
                      className="validation-sort-button"
                      onClick={() => changeSort(key)}
                    >
                      {label}
                      <SortIcon direction={sort.key === key ? sort.direction : ""} />
                    </button>
                  </th>
                ))}
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length ? (
                visibleRows.map((row) => (
                  <tr key={row.no}>
                    {COLUMNS.map(({ key }) => <td key={key}>{row[key]}</td>)}
                    <td>
                      <button
                        type="button"
                        className="validation-row-action"
                        aria-label={`Validasi ${row.nama}`}
                        onClick={() => setNotice(`Data ${row.nama} siap divalidasi.`)}
                      >
                        <Check aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="validation-empty-cell" colSpan={COLUMNS.length + 1}>
                    Tidak ada data yang tersedia dalam tabel.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="validation-table-footer">
          <span>
            Menampilkan {firstEntry} hingga {lastEntry} dari {filteredRows.length} entri
          </span>
          <nav className="validation-pagination" aria-label="Navigasi halaman tabel">
            <PaginationButton disabled={page === 0} onClick={() => setPage(0)}>
              Pertama
            </PaginationButton>
            <PaginationButton
              disabled={page === 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              <ChevronLeft aria-hidden="true" />
              Sebelumnya
            </PaginationButton>
            <span className="validation-page-indicator">
              {pageCount === 0 ? 0 : page + 1} / {pageCount}
            </span>
            <PaginationButton
              disabled={page >= pageCount - 1}
              onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
            >
              Berikutnya
              <ChevronRight aria-hidden="true" />
            </PaginationButton>
            <PaginationButton
              disabled={page >= pageCount - 1}
              onClick={() => setPage(Math.max(0, pageCount - 1))}
            >
              Terakhir
            </PaginationButton>
          </nav>
        </div>
      </section>

      <footer className="validation-footer">
        <span>2023 © PT.PINDAD</span>
        <span>Versi 3.1.0-Alfa</span>
      </footer>

      {historyOpen && (
        <div
          className="validation-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setHistoryOpen(false);
          }}
        >
          <section
            className="validation-history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="validation-history-title"
          >
            <div className="validation-modal-heading">
              <h2 id="validation-history-title">Riwayat Validasi</h2>
              <button
                type="button"
                aria-label="Tutup riwayat validasi"
                onClick={() => setHistoryOpen(false)}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <p>Belum ada riwayat validasi untuk ditampilkan.</p>
          </section>
        </div>
      )}
    </div>
  );
}

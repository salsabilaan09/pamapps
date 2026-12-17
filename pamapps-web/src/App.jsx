import { useEffect, useState } from "react";
import "./index.css";
import LoginPage from "./pages/Auth/pages/LoginPage";
import DashboardPage from "./pages/Dashboard/pages/DashboardPage";

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("pamapps_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [divisi, setDivisi] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    let ignore = false;
    async function fetchDivisi() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("http://localhost:4000/api/divisi");
        if (!res.ok) {
          throw new Error("Gagal mengambil data dari server backend");
        }
        const data = await res.json();
        if (!ignore) {
          setDivisi(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchDivisi();
    return () => {
      ignore = true;
    };
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("pamapps_user");
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLoginSuccess={(userData) => setUser(userData)} />;
  }

  return (
    <DashboardPage
      user={user}
      onLogout={handleLogout}
      divisi={divisi}
      loadingDivisi={loading}
      errorDivisi={error}
    />
  );
}

export default App;
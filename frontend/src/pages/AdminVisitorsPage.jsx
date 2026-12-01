import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import { getVisitSummary } from "../services/adminService";
import "../styles/dashboard.css";

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

function AdminVisitorsPage() {
  const navigate = useNavigate();
  const [visits, setVisits] = useState([]);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [totalVisits, setTotalVisits] = useState(0);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadVisitors() {
      try {
        const summary = await getVisitSummary();
        setVisits(summary.visits);
        setTotalVisits(summary.totalVisits);
        setUniqueVisitors(summary.uniqueVisitors);
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
          return;
        }
        setError("Could not load visitors. Check that the backend is running.");
      } finally {
        setIsLoading(false);
      }
    }

    loadVisitors();
  }, [navigate]);

  // Filter by name, ignoring case and extra spaces
  const filteredVisits = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return visits;
    return visits.filter((visit) => visit.name.toLowerCase().includes(search));
  }, [visits, query]);

  return (
    <AdminLayout title="Visitors" subtitle="Everyone who has opened your portfolio.">
      <section className="dash-stat-grid">
        <div className="glass-panel dash-stat">
          <p className="dash-stat-label">Total visits</p>
          <p className="dash-stat-value">{totalVisits}</p>
        </div>
        <div className="glass-panel dash-stat">
          <p className="dash-stat-label">Unique names</p>
          <p className="dash-stat-value">{uniqueVisitors}</p>
        </div>
      </section>

      <section className="glass-panel dash-panel">
        <div className="visitor-toolbar">
          <h2 className="dash-panel-title">All visits</h2>
          <input
            type="search"
            className="visitor-search"
            placeholder="Search by name"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {error && <p className="dash-empty">{error}</p>}
        {isLoading && <p className="dash-empty">Loading...</p>}
        {!isLoading && !error && filteredVisits.length === 0 && (
          <p className="dash-empty">
            {visits.length === 0 ? "No visits yet." : "No visitors match that name."}
          </p>
        )}

        <ul className="dash-list">
          {filteredVisits.map((visit) => (
            <li key={visit.id} className="dash-list-item">
              <span>{visit.name}</span>
              <span className="dash-list-meta">{formatDate(visit.created_at)}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminLayout>
  );
}

export default AdminVisitorsPage;
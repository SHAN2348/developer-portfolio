import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import {
  getVisitSummary,
  getProjectCount,
  getSectionStatuses,
  getCertificationCount,
  getContactMessages,
} from "../services/adminService";
import "../styles/dashboard.css";

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

// Show a dash while a number is loading or its request failed
function display(value) {
  return value === null || value === undefined ? "—" : value;
}

function StatCard({ label, value, hint }) {
  return (
    <div className="glass-panel dash-stat">
      <p className="dash-stat-label">{label}</p>
      <p className="dash-stat-value">{value}</p>
      {hint && <p className="dash-stat-hint">{hint}</p>}
    </div>
  );
}

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [recentVisits, setRecentVisits] = useState([]);
  const [recentMessages, setRecentMessages] = useState([]);
  const [sectionStatuses, setSectionStatuses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      const [visitResult, projectResult, sectionResult, certificationResult, messageResult] =
        await Promise.allSettled([
          getVisitSummary(),
          getProjectCount(),
          getSectionStatuses(),
          getCertificationCount(),
          getContactMessages(),
        ]);

      // If the token is invalid or expired, return to login
      const results = [visitResult, projectResult, sectionResult, certificationResult, messageResult];
      const isUnauthorized = results.some(
        (result) => result.status === "rejected" && result.reason?.response?.status === 401
      );
      if (isUnauthorized) {
        localStorage.removeItem("adminToken");
        navigate("/admin/login");
        return;
      }

      // A failed request leaves its value as null, so the card shows a dash
      const visits = visitResult.status === "fulfilled" ? visitResult.value : null;
      const projects = projectResult.status === "fulfilled" ? projectResult.value : null;
      const sections = sectionResult.status === "fulfilled" ? sectionResult.value : null;
      const certifications =
        certificationResult.status === "fulfilled" ? certificationResult.value : null;
      const messages = messageResult.status === "fulfilled" ? messageResult.value : null;

      setStats({
        totalVisits: visits?.totalVisits ?? null,
        uniqueVisitors: visits?.uniqueVisitors ?? null,
        projects,
        publishedSections: sections ? sections.filter((s) => s.is_published).length : null,
        totalSections: sections ? sections.length : null,
        certifications,
        unreadMessages: messages ? messages.filter((m) => !m.is_read).length : null,
      });

      setRecentVisits(visits ? visits.visits.slice(0, 8) : []);
      setRecentMessages(messages ? messages.slice(0, 5) : []);
      setSectionStatuses(sections || []);
      setIsLoading(false);
    }

    loadOverview();
  }, [navigate]);

  return (
    <AdminLayout title="Overview" subtitle="A quick look at your portfolio.">
      <section className="dash-stat-grid">
        <StatCard
          label="Total visits"
          value={display(stats.totalVisits)}
          hint={stats.uniqueVisitors != null ? `${stats.uniqueVisitors} unique` : null}
        />
        <StatCard label="Projects" value={display(stats.projects)} />
        <StatCard
          label="Sections published"
          value={
            stats.totalSections != null
              ? `${stats.publishedSections} of ${stats.totalSections}`
              : "—"
          }
        />
        <StatCard label="Certifications" value={display(stats.certifications)} />
        <StatCard
          label="Unread messages"
          value={display(stats.unreadMessages)}
          hint={stats.unreadMessages > 0 ? "Needs a reply" : null}
        />
      </section>

      <section className="dash-columns">
        <div className="glass-panel dash-panel">
          <h2 className="dash-panel-title">Recent visitors</h2>
          {isLoading && <p className="dash-empty">Loading...</p>}
          {!isLoading && recentVisits.length === 0 && (
            <p className="dash-empty">No visits yet.</p>
          )}
          <ul className="dash-list">
            {recentVisits.map((visit) => (
              <li key={visit.id} className="dash-list-item">
                <span>{visit.name}</span>
                <span className="dash-list-meta">{formatDate(visit.created_at)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel dash-panel">
          <h2 className="dash-panel-title">Recent messages</h2>
          {isLoading && <p className="dash-empty">Loading...</p>}
          {!isLoading && recentMessages.length === 0 && (
            <p className="dash-empty">No messages yet.</p>
          )}
          <ul className="dash-list">
            {recentMessages.map((message) => (
              <li key={message.id} className="dash-list-item">
                <div>
                  <strong>{message.name}</strong>
                  <div className="dash-list-meta">{message.subject}</div>
                </div>
                <div className="dash-list-side">
                  {!message.is_read && <span className="unread-badge">New</span>}
                  <span className="dash-list-meta">{formatDate(message.created_at)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="glass-panel dash-panel">
        <h2 className="dash-panel-title">Portfolio sections</h2>
        <div className="section-status-grid">
          {sectionStatuses.map((section) => (
            <div key={section.id} className="section-status-card">
              <span>{section.title}</span>
              <span
                className={`status-badge ${
                  section.is_published ? "status-published" : "status-draft"
                }`}
              >
                {section.is_published ? "Published" : "Draft"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminDashboardPage;
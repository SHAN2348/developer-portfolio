import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

// "ready: false" items show as "Soon" until their pages are built
const NAV_ITEMS = [
  { label: "Overview", path: "/admin/dashboard", ready: true },
  { label: "Visitors", ready: false },
  { label: "Messages", ready: false },
  { label: "Projects", ready: false },
  { label: "Skills", ready: false },
  { label: "Education", ready: false },
  { label: "Experience", ready: false },
  { label: "Certifications", ready: false },
  { label: "Achievements", ready: false },
  { label: "Resume", ready: false },
  { label: "Contact", ready: false },
];

function AdminLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <span className="admin-brand">Admin</span>
          <button
            type="button"
            className="admin-menu-toggle"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((previous) => !previous)}
          >
            {isMenuOpen ? "Close" : "Menu"}
          </button>
        </div>

        <nav className={`admin-nav ${isMenuOpen ? "admin-nav-open" : ""}`}>
          {NAV_ITEMS.map((item) =>
            item.ready ? (
              <NavLink
                key={item.label}
                to={item.path}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "admin-nav-active" : ""}`
                }
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ) : (
              <span key={item.label} className="admin-nav-link admin-nav-disabled">
                {item.label}
                <em>Soon</em>
              </span>
            )
          )}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{title}</h1>
            {subtitle && <p className="admin-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="logout-button" onClick={handleLogout}>
            Log out
          </button>
        </header>

        {children}
      </div>
    </div>
  );
}

export default AdminLayout;
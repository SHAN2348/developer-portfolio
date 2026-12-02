import { useState } from "react";
import "../../styles/navbar.css";

// Nav order follows the page. A link appears only when its section is published.
// Each section on the page has an id equal to its type (for example id="projects").
const NAV_ORDER = [
  "about",
  "projects",
  "skills",
  "education",
  "experience",
  "certifications",
  "achievements",
  "resume",
  "contact",
];

function Navbar({ visitorName, sections = [] }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  // Labels come from the section titles in admin
  const links = NAV_ORDER.map((type) => sections.find((item) => item.section_type === type))
    .filter(Boolean)
    .map((section) => ({ id: section.section_type, label: section.title }));

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <a href="#top" className="sidebar-brand" onClick={closeMenu}>
          {visitorName ? `Hi, ${visitorName}` : "Portfolio"}
        </a>

        <button
          type="button"
          className="sidebar-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((previous) => !previous)}
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      <nav className={`sidebar-links ${isMenuOpen ? "sidebar-links-open" : ""}`}>
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`} onClick={closeMenu}>
            {link.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export default Navbar;
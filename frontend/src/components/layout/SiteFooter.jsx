import "../../styles/footer.css";

const CONTACT_FIELDS = [
  { key: "email", label: "Email", icon: "✉️", href: (value) => `mailto:${value}` },
  { key: "phone", label: "Phone", icon: "📞", href: (value) => `tel:${value}` },
  { key: "location", label: "Location", icon: "📍" },
  { key: "linkedin", label: "LinkedIn", icon: "💼", external: true },
  { key: "github", label: "GitHub", icon: "💻", external: true },
];

function SiteFooter({ contact, name }) {
  const visibleFields = contact
    ? CONTACT_FIELDS.filter((field) => contact[field.key])
    : [];
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer glass-panel">
      {visibleFields.length > 0 && (
        <ul className="footer-grid">
          {visibleFields.map((field, index) => {
            const value = contact[field.key];
            const isLink = Boolean(field.href || field.external);
            const href = field.href ? field.href(value) : value;

            const content = (
              <>
                <span className="footer-icon" aria-hidden="true">
                  {field.icon}
                </span>
                <span className="footer-text">
                  <span className="footer-label">{field.label}</span>
                  <span className="footer-value">{value}</span>
                </span>
              </>
            );

            return (
              <li
                key={field.key}
                className="footer-item"
                style={{ "--delay": `${index * 0.08}s` }}
              >
                {isLink ? (
                  <a
                    className="footer-card"
                    href={href}
                    target={field.external ? "_blank" : undefined}
                    rel={field.external ? "noopener noreferrer" : undefined}
                  >
                    {content}
                  </a>
                ) : (
                  <div className="footer-card">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="footer-copy">
        © {year}
        {name ? ` ${name}` : ""}
      </p>
    </footer>
  );
}

export default SiteFooter;
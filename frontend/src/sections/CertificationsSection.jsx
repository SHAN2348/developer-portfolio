import "../styles/sections.css";
import certificateImg from "../assets/3d/certificate.webp";

function CertificationsSection({ certifications, title }) {
  // Hide the whole section until real certifications exist
  if (!certifications || certifications.length === 0) {
    return null;
  }

  // Sort by the display_order set in the admin panel
  const sorted = [...certifications].sort((a, b) => a.display_order - b.display_order);

  return (
    <section id="certifications" className="glass-panel portfolio-section section-decor">
      <img src={certificateImg} alt="" aria-hidden="true" className="side-decor decor-right-top decor-float-delayed" />
      <h2 className="section-title">{title}</h2>

      <div className="certifications-list">
        {sorted.map((item) => (
          <article key={item.id} className="certification-item">
            <div className="certification-header">
              <h3 className="project-title">{item.title}</h3>
              {item.issue_date && (
                <span className="timeline-period">{item.issue_date}</span>
              )}
            </div>

            <p className="timeline-subtitle">{item.issuing_organization}</p>

            {/* The PDF is shown on the page itself. No download button or new-tab link. */}
            <iframe
              className="certificate-frame"
              src={`${item.pdf_url}#toolbar=0&navpanes=0`}
              title={item.title}
              loading="lazy"
            />
          </article>
        ))}
      </div>
    </section>
  );
}

export default CertificationsSection;
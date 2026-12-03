import "../styles/sections.css";
import resumeDocImg from "../assets/3d/resume-doc.webp";

function ResumeSection({ resumes, title }) {
  // Hide the whole section until a resume is published
  if (!resumes || resumes.length === 0) {
    return null;
  }

  // Show the first resume in the admin's display order
  const sorted = [...resumes].sort((a, b) => a.display_order - b.display_order);
  const primary = sorted[0];

  return (
    <section id="resume" className="glass-panel portfolio-section section-decor">
      <img src={resumeDocImg} alt="" aria-hidden="true" className="side-decor decor-left decor-float" />
      <h2 className="section-title">{title}</h2>

      <div className="certification-item">
        <div className="certification-header">
          <h3 className="project-title">{primary.title}</h3>
          <a
            className="resume-download"
            href={primary.pdf_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Download PDF
          </a>
        </div>

        <iframe
          className="certificate-frame"
          src={`${primary.pdf_url}#toolbar=0&navpanes=0`}
          title={primary.title}
          loading="lazy"
        />
      </div>
    </section>
  );
}

export default ResumeSection;
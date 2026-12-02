import "../styles/sections.css";

function AchievementsSection({ achievements, title }) {
  // Hide the whole section until real achievements exist
  if (!achievements || achievements.length === 0) {
    return null;
  }

  // Sort by the display_order set in the admin panel
  const sorted = [...achievements].sort((a, b) => a.display_order - b.display_order);

  return (
    <section id="achievements" className="glass-panel portfolio-section">
      <h2 className="section-title">{title}</h2>

      <div className="projects-grid">
        {sorted.map((item) => (
          <article key={item.id} className="project-card">
            <h3 className="project-title">{item.title}</h3>

            {(item.organization || item.date) && (
              <p className="timeline-subtitle">
                {[item.organization, item.date].filter(Boolean).join(" · ")}
              </p>
            )}

            <p className="project-description">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AchievementsSection;
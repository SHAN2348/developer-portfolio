import "../styles/hero.css";

function HeroSection({ visitorName, section }) {
  // Hero text comes from the Hero section in admin. Missing fields are hidden.
  const content = section?.content || {};

  return (
    <section id="hero" className="hero">
      <div className="glass-panel hero-card">
        <p className="hero-greeting">
          {visitorName ? `Hello ${visitorName}, welcome to my portfolio` : "Welcome to my portfolio"}
        </p>
        {content.name && <h1 className="hero-name">{content.name}</h1>}
        {content.role && <p className="hero-role">{content.role}</p>}
        {content.summary && <p className="hero-summary">{content.summary}</p>}
        {content.cta_label && (
          <a href="#projects" className="welcome-button hero-cta">
            {content.cta_label}
          </a>
        )}
      </div>
    </section>
  );
}

export default HeroSection;
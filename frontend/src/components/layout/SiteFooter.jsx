import "../../styles/footer.css";
import gearsGlobeImg from "../../assets/3d/gears-globe.webp";

function SiteFooter({ name }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer glass-panel">
      <img
        src={gearsGlobeImg}
        alt=""
        aria-hidden="true"
        className="side-decor decor-footer-left decor-float-delayed"
      />
      <p className="footer-copy">
        © {year}
        {name ? ` ${name}` : ""}. All rights reserved.
      </p>
    </footer>
  );
}

export default SiteFooter;
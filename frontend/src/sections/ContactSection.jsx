import { useState } from "react";
import "../styles/sections.css";
import { sendContactMessage } from "../services/contactService";
import mailboxImg from "../assets/3d/mailbox.webp";
import githubImg from "../assets/3d/github.webp";
import linkedinImg from "../assets/3d/linkedin.webp";
import emailImg from "../assets/3d/email.webp";
import phoneImg from "../assets/3d/phone.webp";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

const ALT_CONTACT_FIELDS = [
  { key: "github", label: "GitHub", image: githubImg, external: true },
  { key: "linkedin", label: "LinkedIn", image: linkedinImg, external: true },
  { key: "email", label: "Email", image: emailImg, href: (value) => `mailto:${value}` },
  { key: "phone", label: "Phone", image: phoneImg, href: (value) => `tel:${value}` },
];

function ContactSection({ contact, title }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [isSending, setIsSending] = useState(false);

  // Hide the whole section while the Contact section is unpublished
  if (!contact) {
    return null;
  }

  const altItems = ALT_CONTACT_FIELDS.filter((field) => contact[field.key]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setStatus({ type: "", text: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSending(true);
    setStatus({ type: "", text: "" });

    try {
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setForm(EMPTY_FORM);
      setStatus({ type: "success", text: "Thanks! Your message has been sent." });
    } catch (error) {
      const text =
        error.response?.status === 422
          ? "Please check each field and try again."
          : "Could not send your message. Please try again later.";
      setStatus({ type: "error", text });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section id="contact" className="glass-panel portfolio-section">
      <h2 className="section-title">{title}</h2>

      <div className="contact-layout">
        {altItems.length > 0 && (
          <aside className="contact-alt">
            <h3 className="contact-alt-title">Alternative Contact</h3>
            <ul className="contact-alt-list">
              {altItems.map((field) => {
                const value = contact[field.key];
                const href = field.href ? field.href(value) : value;
                return (
                  <li key={field.key}>
                    <a
                      className="contact-alt-link"
                      href={href}
                      target={field.external ? "_blank" : undefined}
                      rel={field.external ? "noopener noreferrer" : undefined}
                    >
                      <img
                        className="contact-alt-icon"
                        src={field.image}
                        alt=""
                        aria-hidden="true"
                      />
                      <span className="contact-alt-text">
                        <strong>{field.label}</strong>
                        <small>{value}</small>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <img
              src={mailboxImg}
              alt=""
              aria-hidden="true"
              className="contact-mailbox decor-float"
            />
          </aside>
        )}

        <div className="contact-form-wrap">
          <form className="contact-form" onSubmit={handleSubmit}>
            <input
              name="name"
              className="contact-input"
              placeholder="Your name"
              value={form.name}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
              disabled={isSending}
            />
            <input
              name="email"
              type="email"
              className="contact-input"
              placeholder="Your email"
              value={form.email}
              onChange={handleChange}
              required
              disabled={isSending}
            />
            <input
              name="subject"
              className="contact-input"
              placeholder="Subject"
              value={form.subject}
              onChange={handleChange}
              minLength={3}
              maxLength={150}
              required
              disabled={isSending}
            />
            <textarea
              name="message"
              className="contact-input contact-textarea"
              placeholder="Your message"
              value={form.message}
              onChange={handleChange}
              minLength={10}
              maxLength={5000}
              required
              disabled={isSending}
            />
            <button type="submit" className="welcome-button" disabled={isSending}>
              {isSending ? "Sending..." : "Send message"}
            </button>
          </form>

          {status.text && (
            <p className={status.type === "success" ? "contact-success" : "contact-error"}>
              {status.text}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ContactSection;
import { useState } from "react";
import "../styles/sections.css";
import { sendContactMessage } from "../services/contactService";

const CONTACT_FIELDS = [
  { key: "email", label: "Email", href: (value) => `mailto:${value}` },
  { key: "phone", label: "Phone", href: (value) => `tel:${value}` },
  { key: "location", label: "Location" },
  { key: "linkedin", label: "LinkedIn", external: true },
  { key: "github", label: "GitHub", external: true },
];

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

function ContactSection({ contact }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [isSending, setIsSending] = useState(false);

  // Hide the whole section while the Contact section is unpublished
  if (!contact) {
    return null;
  }

  // Show only the details you've filled in
  const visibleFields = CONTACT_FIELDS.filter((field) => contact[field.key]);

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
      <h2 className="section-title">Contact</h2>

      {visibleFields.length > 0 && (
        <ul className="contact-details">
          {visibleFields.map((field) => (
            <li key={field.key} className="contact-item">
              <span className="contact-label">{field.label}</span>
              {field.external ? (
                <a href={contact[field.key]} target="_blank" rel="noopener noreferrer">
                  {contact[field.key]}
                </a>
              ) : field.href ? (
                <a href={field.href(contact[field.key])}>{contact[field.key]}</a>
              ) : (
                <span>{contact[field.key]}</span>
              )}
            </li>
          ))}
        </ul>
      )}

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
    </section>
  );
}

export default ContactSection;
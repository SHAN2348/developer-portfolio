import { useState } from "react";
import "../styles/sections.css";
import { sendContactMessage } from "../services/contactService";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

function ContactSection({ contact, title }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [isSending, setIsSending] = useState(false);

  // Hide the whole section while the Contact section is unpublished
  if (!contact) {
    return null;
  }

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
"use client";

import { useState, type FormEvent } from "react";
import { contactSchema } from "@/lib/validation/contact";
import { profile } from "@/lib/portfolio-data";

const contactEndpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim() ?? "";
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "";
const endpointIsSecure = contactEndpoint.length > 0 && /^https:\/\//i.test(contactEndpoint);
const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail);

export function ContactTerminal() {
  const [form, setForm] = useState({ name: "", email: "", message: "", company: "" });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastSentAt, setLastSentAt] = useState(0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setError("");
    if (form.company) {
      setForm({ name: "", email: "", message: "", company: "" });
      setStatus("Message accepted.");
      return;
    }
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form fields and try again.");
      return;
    }
    if (!endpointIsSecure) {
      setError("The contact endpoint is not configured. Use the public GitHub link until a secure form provider is enabled.");
      return;
    }
    const now = Date.now();
    if (now - lastSentAt < 15_000) {
      setError("Please wait before sending another message.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ name: parsed.data.name, email: parsed.data.email, message: parsed.data.message, _gotcha: "" })
      });
      if (!response.ok) throw new Error("The contact provider did not accept this message. Try again later or use GitHub.");
      setLastSentAt(now);
      setForm({ name: "", email: "", message: "", company: "" });
      setStatus("Message submitted to the configured contact provider.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Message could not be sent. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="section-heading">
        <div><p className="eyebrow">Start a conversation / 08</p><h2 id="contact-title">Good work starts<br /><em>with a clear signal.</em></h2></div>
        <p className="section-intro">
          {endpointIsSecure
            ? "A secure HTTPS provider is connected for messages sent through this form. Keep the first note concise and specific."
            : "This static site has no message server connected. Start through the public GitHub profile; no message form is shown until a secure HTTPS provider is configured."}
        </p>
      </div>
      <div className="contact-grid">
        {endpointIsSecure ? (
          <form className="contact-form" onSubmit={(event) => void submit(event)} noValidate>
            <div className="form-row">
              <label className="field-label" htmlFor="contact-name">YOUR NAME<input id="contact-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" maxLength={80} required /></label>
              <label className="field-label" htmlFor="contact-email">EMAIL ADDRESS<input id="contact-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" maxLength={254} required /></label>
            </div>
            <label className="field-label" htmlFor="contact-message">MESSAGE<textarea id="contact-message" rows={5} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} maxLength={4000} required /></label>
            <label className="honeypot" htmlFor="contact-company" aria-hidden="true">Leave this field empty<input id="contact-company" tabIndex={-1} autoComplete="off" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} /></label>
            <div className="form-submit-row">
              <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}<span aria-hidden="true">↗</span></button>
              <span className="field-hint">HTTPS provider configured · client validation · honeypot</span>
            </div>
            {status && <p className="form-success" role="status">{status}</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
          </form>
        ) : (
          <div className="contact-offline">
            <p className="eyebrow">CONTACT ROUTE / FORM NOT CONNECTED</p>
            <h3>No dead-end forms.</h3>
            <p>The portfolio will not pretend to deliver a message when no secure inbox is connected. Use the public channel alongside this panel to start a conversation.</p>
            <span className="contact-offline-foot">FORM STATUS · DISABLED UNTIL HTTPS PROVIDER CONFIGURED</span>
          </div>
        )}
        <aside className="contact-aside">
          <div className="contact-aside-card"><p className="eyebrow">Direct channel</p><h3>Open source.<br />Open conversation.</h3><a className="contact-link" href={profile.githubUrl} target="_blank" rel="noreferrer">GitHub profile <span aria-hidden="true">↗</span></a>{emailIsValid && <a className="contact-link" href={`mailto:${contactEmail}`}>Email <span aria-hidden="true">↗</span></a>}</div>
          <p className="privacy-disclaimer">
            {endpointIsSecure
              ? "Form submissions are routed to the configured provider over HTTPS. This static portfolio does not store messages or operate its own mail server. Do not submit passwords, identity documents, or sensitive financial information."
              : "No message is collected or stored by this page. The GitHub profile is the available public contact route until a secure provider is configured."}
          </p>
        </aside>
      </div>
    </section>
  );
}

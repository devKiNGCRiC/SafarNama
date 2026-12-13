import React, { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { http } from "../../config/api";
import { SOCIALS } from "../../config/socials";
import TextField from "../../Components/common/TextField";
import Scene from "../../Components/Scene/Scene";
import "./Contact.scss";

const EMPTY = { firstName: "", lastName: "", email: "", phone: "", message: "" };

const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [error, setError] = useState("");

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
    required: true,
  });

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      await http.post("/api/v1/contact", form);
      setForm(EMPTY);
      setStatus("sent");
    } catch (err) {
      setError(err.response?.data?.message || "Your message did not go through. Check your connection and send it again.");
      setStatus("idle");
    }
  };

  return (
    <>
      <Scene photo="thar" size="low" title="Contact us">
        <p>Questions, corrections or something broken: tell us and a person will read it.</p>
      </Scene>
      <div className="sn-wrap sn-page">
        <div className="contact">
          {status === "sent" ? (
            <div className="sn-panel sn-state" role="status">
              <h2>Your message is with us</h2>
              <p>We will reply to the email you gave.</p>
              <button type="button" className="sn-btn ghost" onClick={() => setStatus("idle")}>
                Write another
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="sn-panel sn-form">
              <div className="row">
                <TextField label="First name" autoComplete="given-name" maxLength={60} {...field("firstName")} />
                <TextField label="Last name" autoComplete="family-name" maxLength={60} {...field("lastName")} />
              </div>
              <div className="row">
                <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
                <TextField label="Phone" type="tel" autoComplete="tel" maxLength={30} {...field("phone")} />
              </div>
              <TextField label="Message" as="textarea" rows={6} maxLength={2000} {...field("message")} />
              {error && (
                <p className="sn-note bad" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="sn-btn contact-send" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
          <aside>
            <h2>Or reach us directly</h2>
            <ul className="contact-ways">
              <li>
                <a href="mailto:safarnama252935@gmail.com">
                  <Mail size={22} aria-hidden="true" /> safarnama252935@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:+918732093825">
                  <Phone size={22} aria-hidden="true" /> +91 87320 93825
                </a>
              </li>
              {SOCIALS.map(({ name, icon: Icon, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <Icon size={22} aria-hidden="true" /> {name}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </>
  );
};

export default Contact;

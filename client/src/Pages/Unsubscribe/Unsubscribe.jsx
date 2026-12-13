import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { http } from "../../config/api";
import "../Auth/PasswordPages.scss";

// Leave the newsletter. Emails can link here as /unsubscribe?email=... to fill in the address.
const Unsubscribe = () => {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [status, setStatus] = useState("idle"); // idle | sending | done
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setMessage("");
    try {
      const res = await http.post("/api/v1/newsletter/unsubscribe", { email: email.trim() });
      setMessage(res.data.message);
      setStatus("done");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not unsubscribe right now. Please try again.");
      setStatus("idle");
    }
  };

  return (
    <div className="pw-page">
      <div className="pw-card">
        <h1>Unsubscribe</h1>
        {status === "done" ? (
          <>
            <p className="pw-ok" role="status">{message}</p>
            <Link to="/home" className="pw-btn">Back to SafarNama</Link>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <p>Enter your email address to stop getting the SafarNama newsletter. Your account, if you have one, is not affected.</p>
            <label htmlFor="unsub-email">Email</label>
            <input
              id="unsub-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {message && <div className="pw-error" role="alert">{message}</div>}
            <button className="pw-btn" disabled={status === "sending" || !email.trim()}>
              {status === "sending" ? "Unsubscribing…" : "Unsubscribe"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Unsubscribe;

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../api/authRequest";
import AuthShell from "../../Components/Auth/AuthShell";
import TextField from "../../Components/common/TextField";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter your full email address");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      await forgotPassword(value);
      setStatus("sent");
    } catch (err) {
      setError(err?.message || "Could not send the email. Please try again.");
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <AuthShell title="Check your email">
        <div className="sn-form">
          <p className="sn-note" role="status">
            If an account exists for <b>{email.trim()}</b>, we have sent a link to reset the password. It works for 1 hour.
          </p>
          <p className="auth-intro">Nothing there? Look in spam, or try again in a few minutes.</p>
          <Link to="/auth" className="sn-btn wide">
            Back to log in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" intro="Enter the email you signed up with and we will send you a reset link.">
      <form onSubmit={submit} className="sn-form" noValidate>
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <button type="submit" className="sn-btn wide" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send reset link"}
        </button>
        <div className="auth-row">
          <Link to="/auth" className="sn-link">
            Back to log in
          </Link>
        </div>
      </form>
    </AuthShell>
  );
};

export default ForgotPassword;

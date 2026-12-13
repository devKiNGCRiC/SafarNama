import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { http } from "../../config/api";
import AuthShell from "../../Components/Auth/AuthShell";
import TextField from "../../Components/common/TextField";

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
      setMessage(err.response?.data?.message || "Could not unsubscribe you right now. Please try again.");
      setStatus("idle");
    }
  };

  return (
    <AuthShell
      title="Unsubscribe"
      intro={status !== "done" && "This stops the SafarNama newsletter. Your account, if you have one, stays as it is."}
    >
      {status === "done" ? (
        <div className="sn-form">
          <p className="sn-note" role="status">
            {message}
          </p>
          <Link to="/home" className="sn-btn wide">
            Go to the home page
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="sn-form" noValidate>
          <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={message} />
          <button type="submit" className="sn-btn wide" disabled={status === "sending" || !email.trim()}>
            {status === "sending" ? "Unsubscribing…" : "Unsubscribe"}
          </button>
        </form>
      )}
    </AuthShell>
  );
};

export default Unsubscribe;

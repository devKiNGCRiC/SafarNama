import React, { useState } from "react";
import { Link } from "react-router-dom";
import { http } from "../../config/api";
import "./Subscribe.scss";

const Subscribe = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ state: "idle", message: "" }); // idle | sending | done | error

  const subscribe = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!value || status.state === "sending") return;

    setStatus({ state: "sending", message: "" });
    try {
      const res = await http.post("/api/v1/newsletter", { email: value });
      setStatus({ state: "done", message: res.data.message });
      setEmail("");
    } catch (error) {
      setStatus({
        state: "error",
        message: error.response?.data?.message || "Could not subscribe you right now. Please try again.",
      });
    }
  };

  return (
    <section className="sn-section subscribe">
      <div className="sn-wrap">
        <div>
          <h2>New places, by email</h2>
          <p>
            We write when there is something worth reading. You can <Link to="/unsubscribe" className="sn-link">unsubscribe</Link> any time.
          </p>
        </div>
        <form onSubmit={subscribe}>
          <label htmlFor="news-email">Your email</label>
          <div>
            <input
              id="news-email"
              className="sn-input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="sn-btn" disabled={status.state === "sending"}>
              {status.state === "sending" ? "Subscribing…" : "Subscribe"}
            </button>
          </div>
          <p role="status" className={status.state}>
            {status.message}
          </p>
        </form>
      </div>
    </section>
  );
};

export default Subscribe;

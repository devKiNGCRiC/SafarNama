import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { http } from "../../config/api";
import { currentUserId } from "../../utils/currentUser";
import TextField from "../../Components/common/TextField";
import Scene from "../../Components/Scene/Scene";

const RATINGS = ["Poor", "Fair", "Good", "Very good", "Excellent"]; // saved as 1 to 5

const Feedback = () => {
  const auth = useSelector((state) => state.auth);
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!rating) return setError("Choose how SafarNama has been for you");
    if (!feedback.trim()) return setError("Write a line or two so we know why");
    setError("");
    setStatus("sending");
    try {
      await http.post("/api/v1/feedback", { feedback: feedback.trim(), rating, userId: currentUserId(auth) || undefined });
      setStatus("sent");
    } catch (err) {
      setError(err.response?.data?.message || "Your feedback did not go through. Please send it again.");
      setStatus("idle");
    }
  };

  return (
    <>
      <Scene photo="majuli" size="low" narrow title="Give feedback">
        <p>
          What works, what does not, what is missing. If you need an answer, use the{" "}
          <Link to="/contact-Us" className="sn-link">
            contact page
          </Link>{" "}
          instead.
        </p>
      </Scene>
      <div className="sn-wrap narrow sn-page">
        {status === "sent" ? (
          <div className="sn-panel sn-state" role="status">
            <h2>Thank you, we have it</h2>
            <Link to="/home" className="sn-btn">
              Go to the home page
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="sn-panel sn-form">
            <div className="sn-field" role="group" aria-labelledby="fb-rate">
              <span className="label" id="fb-rate">
                How is SafarNama so far?
              </span>
              <div className="sn-chips">
                {RATINGS.map((name, i) => (
                  <button key={name} type="button" className="sn-chip" aria-pressed={rating === i + 1} onClick={() => setRating(i + 1)}>
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <TextField label="Tell us more" as="textarea" rows={6} maxLength={2000} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            {error && (
              <p className="sn-note bad" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="sn-btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send feedback"}
            </button>
          </form>
        )}
      </div>
    </>
  );
};

export default Feedback;

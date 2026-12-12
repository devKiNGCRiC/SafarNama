import React, { useState } from "react";
import { Star } from "lucide-react";
import { MAX_REVIEW_LENGTH } from "../utils/reviewStats";

// onSubmit returns a promise; the parent shows any error.
const ReviewForm = ({ initial, onSubmit, onCancel }) => {
  const [rating, setRating] = useState(initial?.rating || 0);
  const [text, setText] = useState(initial?.reviewText || "");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await onSubmit({ rating, reviewText: text.trim() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="rv-form" onSubmit={submit}>
      <h3>{initial ? "Edit your review" : "Write a review"}</h3>
      <div className="rv-pick" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= rating ? "on" : ""}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} />
            <Star size={28} fill={n <= rating ? "currentColor" : "none"} aria-hidden="true" />
            <span className="rv-sr">{n} {n === 1 ? "star" : "stars"}</span>
          </label>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_REVIEW_LENGTH}
        rows={4}
        aria-label="Your review"
        placeholder="What was it like? What should other travellers know?"
      />
      <div className="rv-form-actions">
        <button className="rv-btn" disabled={saving || !rating || !text.trim()}>
          {saving ? "Saving…" : initial ? "Save changes" : "Post review"}
        </button>
        {onCancel && <button type="button" className="rv-link" onClick={onCancel}>Cancel</button>}
        {!rating && <small>Choose a star rating to post.</small>}
      </div>
    </form>
  );
};

export default ReviewForm;

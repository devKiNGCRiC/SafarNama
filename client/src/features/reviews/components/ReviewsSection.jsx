import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Star } from "lucide-react";
import useRequireLogin from "../../forum/hooks/useRequireLogin";
import { createReview, deleteReview, getReviews, updateReview } from "../api";
import { findMine, reviewStats } from "../utils/reviewStats";
import ReviewForm from "./ReviewForm";
import "../reviews.scss";

const Stars = ({ rating }) => (
  <span className="rv-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} size={16} fill={n <= Math.round(rating) ? "currentColor" : "none"} aria-hidden="true" />
    ))}
  </span>
);

const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });

// Reviews for a tour or a destination. kind: "tour" | "destination"
// onReviews (optional, must be stable) gets the current list, or null while loading.
const ReviewsSection = ({ kind, targetId, onReviews }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const requireLogin = useRequireLogin();
  const myId = isAuthenticated ? user?.id || user?._id : null;

  const [reviews, setReviews] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let alive = true;
    setReviews(null);
    setFailed(false);
    setEditing(false);
    getReviews(kind, targetId)
      .then((r) => alive && setReviews(r.data))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [kind, targetId, attempt]);

  useEffect(() => {
    onReviews?.(reviews);
  }, [reviews, onReviews]);

  const save = async (fields, mine) => {
    try {
      const res = mine ? await updateReview(mine._id, fields) : await createReview(kind, targetId, fields);
      setReviews((list) => (mine ? list.map((r) => (r._id === mine._id ? res.data : r)) : [res.data, ...list]));
      setEditing(false);
      toast.success(mine ? "Review updated" : "Thanks for your review!");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not save your review");
    }
  };

  const remove = async (review) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReview(review._id);
      setReviews((list) => list.filter((r) => r._id !== review._id));
      setEditing(false);
      toast.success("Review deleted");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not delete the review");
    }
  };

  let content;
  if (failed) {
    content = (
      <p className="rv-empty">
        Could not load the reviews. <button type="button" className="rv-link" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
      </p>
    );
  } else if (!reviews) {
    content = <p className="rv-empty">Loading reviews…</p>;
  } else {
    const mine = findMine(reviews, myId);
    const { average, label } = reviewStats(reviews);
    content = (
      <>
        <p className="rv-summary">
          {average && <><strong>{average}</strong><Stars rating={Number(average)} /></>}
          <span>{label}</span>
        </p>

        {!isAuthenticated && (
          <p className="rv-empty">
            <button type="button" className="rv-link" onClick={() => requireLogin("write a review")}>Log in</button> to write a review.
          </p>
        )}
        {isAuthenticated && !mine && <ReviewForm onSubmit={(fields) => save(fields, null)} />}

        <ul className="rv-list">
          {reviews.map((r) => {
            const isMine = r === mine;
            if (isMine && editing) {
              return (
                <li key={r._id}>
                  <ReviewForm initial={r} onSubmit={(fields) => save(fields, r)} onCancel={() => setEditing(false)} />
                </li>
              );
            }
            return (
              <li key={r._id} className="rv-card">
                <header>
                  <span><strong>{r.username}</strong>{isMine && <em>You</em>}<small>{formatDate(r.createdAt)}</small></span>
                  <Stars rating={r.rating} />
                </header>
                <p>{r.reviewText}</p>
                {(isMine || user?.role === "admin") && (
                  <footer>
                    {isMine && <button type="button" className="rv-link" onClick={() => setEditing(true)}>Edit</button>}
                    <button type="button" className="rv-link" onClick={() => remove(r)}>Delete</button>
                  </footer>
                )}
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  return (
    <section className="rv-section" aria-label="Reviews">
      <h2>Traveller reviews</h2>
      {content}
    </section>
  );
};

export default ReviewsSection;

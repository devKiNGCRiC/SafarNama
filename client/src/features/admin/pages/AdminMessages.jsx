import React, { useState } from "react";
import { Mail, Star } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import useCursorList from "../../safargram/hooks/useCursorList";
import { getMessages } from "../api";
import { timeAgo } from "../../safargram/utils/timeAgo";

const Rating = ({ value }) =>
  value ? (
    <span className="ad-stars" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={20} fill={n <= value ? "currentColor" : "none"} aria-hidden="true" />
      ))}
    </span>
  ) : (
    <small>No rating</small>
  );

const AdminMessages = () => {
  const [type, setType] = useState("contact");
  const { items, loading, loadingMore, error, hasMore, loadMore } = useCursorList(
    (cursor) => getMessages({ type, cursor }),
    [type],
  );

  return (
    <AdminLayout title="Messages">
      <div className="ad-subtabs" role="tablist">
        <button role="tab" className={type === "contact" ? "active" : ""} onClick={() => setType("contact")}>Contact form</button>
        <button role="tab" className={type === "feedback" ? "active" : ""} onClick={() => setType("feedback")}>Feedback</button>
      </div>

      {loading && <p className="ad-state">Loading…</p>}
      {error && <p className="ad-state">{error}</p>}
      {!loading && !error && items.length === 0 && <p className="ad-state">No messages yet.</p>}

      {items.map((m) => (
        <article key={m._id} className="ad-message">
          <header>
            {type === "contact" ? (
              <div>
                <h3>{m.name}</h3>
                {m.phone && <small>{m.phone}</small>}
              </div>
            ) : (
              <Rating value={m.rating} />
            )}
            <small>{timeAgo(m.createdAt)}</small>
          </header>
          <p>{m.message}</p>
          {type === "contact" && m.email && (
            <a href={`mailto:${m.email}`} className="ad-btn ghost">
              <Mail size={18} aria-hidden="true" /> Reply to {m.email}
            </a>
          )}
        </article>
      ))}
      {hasMore && (
        <div className="ad-more">
          <button type="button" className="ad-btn ghost" onClick={loadMore} disabled={loadingMore}>{loadingMore ? "Loading…" : "Load more"}</button>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminMessages;

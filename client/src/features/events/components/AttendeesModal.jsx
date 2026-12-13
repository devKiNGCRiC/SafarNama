import React, { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { getEventAttendees } from "../api";
import { attendeesCsv, saveFile } from "../utils/eventFormat";
import "../events.scss";
import "../../admin/admin.scss"; // the same table as the admin screens

const formatDay = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// Who registered (organizer / admin only - the server refuses everyone else).
const AttendeesModal = ({ event, onClose }) => {
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getEventAttendees(event._id)
      .then((r) => alive && setPeople(r.data))
      .catch((e) => alive && setError(e.response?.data?.message || "Could not load the attendee list"));
    return () => {
      alive = false;
    };
  }, [event._id]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="ev-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ev-modal wide" role="dialog" aria-modal="true" aria-labelledby="ev-att-title">
        <header>
          <h2 id="ev-att-title">Who is coming to {event.title}</h2>
          <button type="button" className="sn-iconbtn" aria-label="Close" onClick={onClose} autoFocus><X size={22} /></button>
        </header>
        {error && <div className="ev-error">{error}</div>}
        {!people && !error && <p>Loading…</p>}
        {people && people.length === 0 && <p>Nobody has registered yet.</p>}
        {people && people.length > 0 && (
          <>
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Registered</th></tr></thead>
                <tbody>
                  {people.map((p) => (
                    <tr key={p._id}>
                      <td><strong>{p.name || p.username}</strong></td>
                      <td data-label="Username">@{p.username}</td>
                      <td data-label="Email"><a href={`mailto:${p.email}`} className="sn-link">{p.email}</a></td>
                      <td data-label="Registered">{formatDay(p.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ev-modal-actions">
              <button
                type="button"
                className="ev-btn"
                onClick={() => saveFile("attendees.csv", "text/csv;charset=utf-8", `\ufeff${attendeesCsv(people)}`)}
              >
                <Download size={18} aria-hidden="true" /> Download list
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AttendeesModal;

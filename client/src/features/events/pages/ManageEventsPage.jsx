import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import AdminLayout from "../../admin/components/AdminLayout";
import { deleteEvent, getEvents } from "../api";
import EventForm from "../components/EventForm";
import AttendeesModal from "../components/AttendeesModal";
import { formatDateRange, typeLabel } from "../utils/eventFormat";
import "../events.scss";

// Admin screen: every event, with create / edit / delete and the attendee list.
const ManageEventsPage = () => {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // null | "new" | event
  const [attendeesOf, setAttendeesOf] = useState(null);

  const load = useCallback(async () => {
    try {
      const r = await getEvents({ when: "all" });
      setEvents(r.data);
      setError("");
    } catch {
      setError("Could not load events.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (event) => {
    const question =
      event.registeredCount && !event.isPast
        ? `Cancel and delete "${event.title}"? Everyone registered (${event.registeredCount}) will be told.`
        : `Delete "${event.title}"?`;
    if (!window.confirm(question)) return;
    try {
      await deleteEvent(event._id);
      setEvents((list) => list.filter((e) => e._id !== event._id));
      toast.success("Event deleted");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not delete the event");
    }
  };

  return (
    <AdminLayout
      title="Events"
      action={
        <button type="button" className="sn-btn yellow" onClick={() => setForm("new")}>
          <Plus size={20} aria-hidden="true" /> New event
        </button>
      }
    >
      <p className="ad-muted">
        <Link to="/events" className="sn-link">See the public events page</Link>
      </p>
      {error && <div className="ad-state">{error}</div>}
      {!events && !error && <div className="ad-state">Loading…</div>}
      {events && events.length === 0 && <div className="ad-state">No events yet. Create the first one!</div>}

      {events && events.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Event</th><th>When</th><th>Registered</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id} className={e.isPast ? "past-row" : ""}>
                  <td>
                    <Link to={`/events/${e._id}`}><strong>{e.title}</strong></Link>
                    <div><small>{typeLabel(e.type)}{e.isPast ? ", ended" : ""}</small></div>
                  </td>
                  <td data-label="When">{formatDateRange(e.startDate, e.endDate)}</td>
                  <td data-label="Registered">{e.registeredCount}{e.capacity ? ` / ${e.capacity}` : ""}</td>
                  <td>
                    <div className="ad-actions">
                      <button type="button" className="ad-link" onClick={() => setForm(e)}>Edit</button>
                      <button type="button" className="ad-link" onClick={() => setAttendeesOf(e)}>Attendees</button>
                      <button type="button" className="ad-link danger" onClick={() => remove(e)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <EventForm
          event={form === "new" ? null : form}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            load();
          }}
        />
      )}
      {attendeesOf && <AttendeesModal event={attendeesOf} onClose={() => setAttendeesOf(null)} />}
    </AdminLayout>
  );
};

export default ManageEventsPage;

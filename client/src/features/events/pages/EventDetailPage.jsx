import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { CalendarPlus, Clock, Leaf, MapPin, Pencil, Share2, Users } from "lucide-react";
import { getEvent, getEvents } from "../api";
import AttendeesModal from "../components/AttendeesModal";
import CalendarLeaf from "../components/CalendarLeaf";
import EventForm from "../components/EventForm";
import EventRow from "../components/EventRow";
import RegisterButton from "../components/RegisterButton";
import { formatDateRange, mapUrl, saveFile, spotsText, startsIn, toIcs, typeLabel } from "../utils/eventFormat";
import { ECO_GUIDES_ENABLED } from "../../../config/features";
import Loader from "../../../Components/Loader/Loader";
import Scene from "../../../Components/Scene/Scene";
import "../events.scss";

const EventDetailPage = () => {
  const { id } = useParams();
  const me = useSelector((state) => state.auth.user);
  const [event, setEvent] = useState(null);
  const [others, setOthers] = useState([]);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(""); // "" | "attendees" | "edit"

  useEffect(() => {
    let alive = true;
    setEvent(null);
    setOthers([]);
    setError("");
    setDialog("");
    getEvent(id)
      .then((r) => alive && setEvent(r.data))
      .catch((e) => alive && setError(e.response?.status === 404 ? "This event is not on the calendar any more" : "We could not open this event"));
    getEvents()
      .then((r) => alive && setOthers(r.data.filter((e) => e._id !== id).slice(0, 3)))
      .catch(() => {}); // only an extra
    return () => {
      alive = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="sn-wrap sn-page">
        <div className="sn-state" role="alert">
          <h1>{error}</h1>
          <Link to="/events" className="sn-btn">
            See all events
          </Link>
        </div>
      </div>
    );
  }
  if (!event) return <Loader />;

  const myId = String(me?.id || me?._id || "");
  const canManage = me?.role === "admin" || (event.organizer && String(event.organizer._id) === myId);
  const soon = startsIn(event);
  const url = window.location.href.split(/[?#]/)[0];

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: event.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <>
      <Scene
        size="tall"
        photos={event.images}
        title={event.title}
        crumbs={
          <nav className="sn-crumbs" aria-label="Breadcrumb">
            <Link to="/events">Events</Link>
            <span aria-hidden="true">/</span>
            <span>{typeLabel(event.type)}</span>
          </nav>
        }
      >
        {event.venue && <p>{event.venue}</p>}
      </Scene>
      <div className="ev-page">
        <div className="ev-wrap ev-columns">
          <article className="ev-about">
            <h2>About this event</h2>
            <p className="ev-description">{event.description}</p>
            {event.impact && (
              <div className="ev-impact">
                <Leaf size={26} aria-hidden="true" />
                <div>
                  <h3>What it changes</h3>
                  <p>{event.impact}</p>
                </div>
              </div>
            )}
            {!event.isPast && (
              <>
                <h2>Before you come</h2>
                <ul className="ev-tips">
                  <li>Bring your own bottle, and a cup or box if there is food.</li>
                  <li>Come by bus, train or a shared ride if you can.</li>
                  <li>If your plans change, cancel here so someone else can have your place.</li>
                </ul>
                {ECO_GUIDES_ENABLED && (
                  <Link to="/eco-guides" className="sn-link">
                    Read the eco-guides
                  </Link>
                )}
              </>
            )}
          </article>

          <aside className="ev-ticket" aria-label="Date, place and registration">
            <div className="ev-ticket-top">
              <CalendarLeaf date={event.startDate} big />
              <div>
                {(event.isPast || soon) && <b>{event.isPast ? "Over" : soon}</b>}
                <p>
                  <Clock size={17} aria-hidden="true" />
                  <span>{formatDateRange(event.startDate, event.endDate)}</span>
                </p>
                {event.venue && (
                  <p>
                    <MapPin size={17} aria-hidden="true" />
                    <span>
                      {event.venue}
                      <a href={mapUrl(event.venue)} target="_blank" rel="noreferrer" className="sn-link">
                        Open in a map
                      </a>
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="ev-ticket-foot">
              <p className="ev-spots">
                {event.isPast ? `${event.registeredCount} registered` : `${event.registeredCount} going, ${spotsText(event).toLowerCase()}`}
              </p>
              {event.capacity > 0 && !event.isPast && (
                <div className="ev-fill" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (event.registeredCount / event.capacity) * 100)}%` }} />
                </div>
              )}
              <RegisterButton event={event} onChange={setEvent} />
              <div className="ev-tools">
                {!event.isPast && (
                  <button type="button" onClick={() => saveFile("safarnama-event.ics", "text/calendar;charset=utf-8", toIcs(event, url))}>
                    <CalendarPlus size={18} aria-hidden="true" /> Add to calendar
                  </button>
                )}
                <button type="button" onClick={share}>
                  <Share2 size={18} aria-hidden="true" /> Share
                </button>
                {canManage && (
                  <>
                    <button type="button" onClick={() => setDialog("attendees")}>
                      <Users size={18} aria-hidden="true" /> Attendees
                    </button>
                    <button type="button" onClick={() => setDialog("edit")}>
                      <Pencil size={18} aria-hidden="true" /> Edit
                    </button>
                  </>
                )}
              </div>
              {event.organizer && (
                <p className="ev-host">
                  Organised by <Link to={`/profile/${event.organizer.username}`}>{event.organizer.username}</Link>
                </p>
              )}
            </div>
          </aside>
        </div>

        {others.length > 0 && (
          <section className="ev-wrap ev-group">
            <h2>Also coming up</h2>
            <div className="ev-list">
              {others.map((e) => (
                <EventRow key={e._id} event={e} onChange={(next) => setOthers((list) => list.map((x) => (x._id === next._id ? next : x)))} />
              ))}
            </div>
          </section>
        )}

        {dialog === "attendees" && <AttendeesModal event={event} onClose={() => setDialog("")} />}
        {dialog === "edit" && (
          <EventForm
            event={event}
            onClose={() => setDialog("")}
            onSaved={(next) => {
              setEvent(next);
              setDialog("");
            }}
          />
        )}
      </div>
    </>
  );
};

export default EventDetailPage;

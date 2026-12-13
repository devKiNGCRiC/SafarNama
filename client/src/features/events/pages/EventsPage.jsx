import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import { getEvents, getMyEvents } from "../api";
import EventRow from "../components/EventRow";
import FestivalYear from "../components/FestivalYear";
import { TYPE_LABELS, groupByMonth } from "../utils/eventFormat";
import Scene from "../../../Components/Scene/Scene";
import "../events.scss";

const TYPES = ["ALL", ...Object.keys(TYPE_LABELS)];

const Group = ({ title, events, onChange }) => (
  <section className="ev-group">
    <h2>{title}</h2>
    <div className="ev-list">
      {events.map((event) => (
        <EventRow key={event._id} event={event} onChange={onChange} />
      ))}
    </div>
  </section>
);
const Months = ({ events, onChange }) =>
  groupByMonth(events).map(({ month, events: list }) => <Group key={month} title={month} events={list} onChange={onChange} />);

const EventsPage = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";
  // the tab and type live in the address, so "back" from an event returns to the same list
  const [params, setParams] = useSearchParams();
  const wanted = params.get("show");
  const tab = wanted === "past" || (wanted === "mine" && isAuthenticated) ? wanted : "upcoming";
  const type = TYPES.includes(params.get("type")) ? params.get("type") : "ALL";
  const show = (next) => setParams(next, { replace: true });
  const keepTab = tab === "past" ? { show: "past" } : {};

  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  // wait a moment after typing before asking the server
  useEffect(() => {
    const timer = setTimeout(() => setSearch(input.trim()), 300);
    return () => clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const request = tab === "mine" ? getMyEvents() : getEvents({ when: tab, type, search });
    request
      .then((r) => alive && setEvents(r.data))
      .catch(() => alive && setError("We could not load the events"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [tab, type, search, attempt]);

  // a row changed (registered / cancelled): update it in place; drop it from "My events" if cancelled
  const replace = (updated) =>
    setEvents((list) =>
      tab === "mine" && !updated.registeredByMe
        ? list.filter((e) => e._id !== updated._id)
        : list.map((e) => (e._id === updated._id ? updated : e)),
    );

  const filtered = tab !== "mine" && (Boolean(search) || type !== "ALL");
  const ready = !loading && !error;
  const ahead = events.filter((e) => !e.isPast);
  const been = events.filter((e) => e.isPast).reverse();
  const lead = tab === "upcoming" && !filtered ? ahead[0] : null;

  return (
    <>
      <Scene
        photo="varanasi"
        title="Events"
        action={
          isAdmin && (
            <Link to="/admin/events" className="sn-btn yellow">
              Manage events
            </Link>
          )
        }
      >
        <p>Clean-up drives, workshops and festivals you can join.</p>
      </Scene>
      <div className="ev-page">
        <div className="ev-wrap">
          <div className="ev-bar">
            <div className="ev-tabs" role="group" aria-label="Which events">
              {[["upcoming", "Coming up"], ["past", "Past"], ...(isAuthenticated ? [["mine", "My events"]] : [])].map(([key, label]) => (
                <button key={key} type="button" aria-pressed={tab === key} onClick={() => show(key === "upcoming" ? {} : { show: key })}>
                  {label}
                </button>
              ))}
            </div>
            {tab !== "mine" && (
              <div className="sn-search">
                <Search size={20} aria-hidden="true" />
                <input
                  className="sn-input"
                  type="search"
                  aria-label="Search events"
                  placeholder="Search by name or place"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
              </div>
            )}
          </div>
          {tab !== "mine" && (
            <div className="sn-chips" role="group" aria-label="Type of event">
              {TYPES.map((t) => (
                <button key={t} type="button" className="sn-chip" aria-pressed={type === t} onClick={() => show({ ...keepTab, ...(t === "ALL" ? {} : { type: t }) })}>
                  {t === "ALL" ? "All types" : TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          )}

          <div className="ev-results" aria-busy={loading}>
            {loading && (
              <>
                <span className="sn-sr" role="status">
                  Loading events
                </span>
                <div className="sn-skel ev-skel" />
                <div className="sn-skel ev-skel" />
              </>
            )}

            {error && (
              <div className="sn-state" role="alert">
                <h2>{error}</h2>
                <button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>
                  Try again
                </button>
              </div>
            )}

            {ready && events.length === 0 && (
              <div className="sn-state">
                {filtered ? (
                  <>
                    <h2>No events match that</h2>
                    <button
                      type="button"
                      className="sn-btn"
                      onClick={() => {
                        setInput("");
                        setSearch("");
                        show(keepTab);
                      }}
                    >
                      Clear the search
                    </button>
                  </>
                ) : tab === "mine" ? (
                  <>
                    <h2>You have not joined an event yet</h2>
                    <p>Events you register for are kept here, with their date and place.</p>
                    <button type="button" className="sn-btn" onClick={() => show({})}>
                      See what is coming up
                    </button>
                  </>
                ) : tab === "past" ? (
                  <h2>No past events yet</h2>
                ) : (
                  <>
                    <h2>Nothing is planned yet</h2>
                    <p>
                      {isAdmin
                        ? "Add the first clean-up, workshop or walk."
                        : "Know a clean-up, workshop or festival that others should join? Tell us about it."}
                    </p>
                    <Link to={isAdmin ? "/admin/events" : "/contact-Us"} className="sn-btn">
                      {isAdmin ? "Add an event" : "Suggest an event"}
                    </Link>
                  </>
                )}
              </div>
            )}

            {ready && tab === "mine" && (
              <>
                <Months events={ahead} onChange={replace} />
                {been.length > 0 && <Group title="Where you have been" events={been} onChange={replace} />}
              </>
            )}
            {ready && tab !== "mine" && (
              <>
                {lead && <EventRow event={lead} onChange={replace} lead />}
                <Months events={lead ? events.slice(1) : events} onChange={replace} />
              </>
            )}
          </div>
        </div>
      </div>
      <FestivalYear />
    </>
  );
};

export default EventsPage;

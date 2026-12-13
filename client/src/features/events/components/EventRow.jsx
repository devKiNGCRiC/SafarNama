import React from "react";
import { Link } from "react-router-dom";
import { Clock, MapPin, Users } from "lucide-react";
import { formatDateRange, spotsText, startsIn, typeLabel } from "../utils/eventFormat";
import Photo from "../../../Components/common/Photo";
import CalendarLeaf from "./CalendarLeaf";
import RegisterButton from "./RegisterButton";
import "../events.scss";

// One line of the calendar. `lead` is the large version, for the next event.
const EventRow = ({ event, onChange, lead = false }) => {
  const soon = startsIn(event);
  const Title = lead ? "h2" : "h3";

  return (
    <article className={`ev-row-card ${lead ? "lead" : ""} ${event.isPast ? "past" : ""}`}>
      <CalendarLeaf date={event.startDate} big={lead} />
      <Link to={`/events/${event._id}`} className="ev-cover" tabIndex={-1} aria-hidden="true">
        <Photo src={event.images?.[0]} />
      </Link>
      <div className="ev-body">
        <p className="ev-kind">
          {typeLabel(event.type)}
          {soon && <b>{soon}</b>}
        </p>
        <Title>
          <Link to={`/events/${event._id}`}>{event.title}</Link>
        </Title>
        <ul className="ev-meta">
          <li>
            <Clock size={17} aria-hidden="true" /> {formatDateRange(event.startDate, event.endDate)}
          </li>
          {event.venue && (
            <li>
              <MapPin size={17} aria-hidden="true" /> {event.venue}
            </li>
          )}
          <li>
            <Users size={17} aria-hidden="true" /> {event.isPast ? `${event.registeredCount} registered` : spotsText(event)}
          </li>
        </ul>
        {lead && <p className="ev-desc">{event.description}</p>}
        {!event.isPast && <RegisterButton event={event} onChange={onChange} />}
      </div>
    </article>
  );
};

export default EventRow;

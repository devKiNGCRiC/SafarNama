import React from "react";
import { dateBadge } from "../utils/eventFormat";

// A page from a tear-off wall calendar. The full date is always written next to it.
const CalendarLeaf = ({ date, big = false }) => {
  const { day, month, weekday } = dateBadge(date);
  return (
    <span className={`ev-leaf ${big ? "big" : ""}`} aria-hidden="true">
      <small>{month}</small>
      <b>{day}</b>
      <i>{weekday}</i>
    </span>
  );
};

export default CalendarLeaf;

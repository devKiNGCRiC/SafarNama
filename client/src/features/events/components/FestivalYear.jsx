import React from "react";
import { MapPin } from "lucide-react";
import { FESTIVALS } from "../data/festivals";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Twelve festivals worth planning a trip around, starting from this month.
const FestivalYear = () => {
  const now = new Date().getMonth();
  const year = [...FESTIVALS.slice(now), ...FESTIVALS.slice(0, now)];
  return (
    <section className="ev-year dark">
      <div className="ev-wrap">
        <h2>A year of festivals</h2>
        <p>One for each month, if you are still choosing when to travel. Many follow the moon, so check this year&apos;s date before you book.</p>
        <ol>
          {year.map((f) => (
            <li key={f.name}>
              <span className="ev-month">{MONTHS[f.month - 1]}</span>
              <div>
                <h3>{f.name}</h3>
                <p className="ev-where">
                  <MapPin size={15} aria-hidden="true" /> {f.place}
                </p>
                <p>{f.about}</p>
                <small>{f.when}</small>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default FestivalYear;

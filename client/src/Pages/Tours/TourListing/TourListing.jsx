import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, SlidersHorizontal } from "lucide-react";
import { http } from "../../../config/api";
import Photo from "../../../Components/common/Photo";
import Scene from "../../../Components/Scene/Scene";
import { rupees } from "../../../utils/money";
import "../../../Components/Place/place.scss";
import "./TourListing.scss";

const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2024, i).toLocaleString("en-IN", { month: "long" }));
const EMPTY = { month: "", season: "", minPrice: "", maxPrice: "", difficulty: "" };
const word = (s) => (s ? s[0] + s.slice(1).toLowerCase() : "");

const nextDate = (tour) => {
  const dates = (tour.schedule || []).map((s) => new Date(s.date)).filter((d) => d > new Date());
  return dates.length ? new Date(Math.min(...dates)) : null;
};

const TourCard = ({ tour: t }) => {
  const date = nextDate(t);
  return (
    <Link to={`/tours/${t._id}`} className="tile tour-tile">
      <Photo src={t.images?.[0]} />
      <span className="tour-tag">
        <b>{rupees(t.pricing.adult)}</b> per person
      </span>
      <span className="tile-text">
        <h2>{t.name}</h2>
        <span>{[t.destination?.name, t.duration?.days && `${t.duration.days} ${t.duration.days === 1 ? "day" : "days"}`, word(t.difficultyLevel)].filter(Boolean).join(", ")}</span>
        <span className="tour-tile-line">{t.description}</span>
        <span>
          <CalendarDays size={17} aria-hidden="true" />{" "}
          {date ? `Next: ${date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : "No dates yet"}
        </span>
      </span>
    </Link>
  );
};

const TourListing = () => {
  const [params, setParams] = useSearchParams();
  const destination = params.get("destination");
  const [tours, setTours] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState(EMPTY);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    // wait a moment while a price is being typed
    const timer = setTimeout(() => {
      const query = Object.fromEntries(Object.entries({ ...filters, destination }).filter(([, v]) => v));
      setFailed(false);
      http
        .get("/api/v1/tours", { params: query })
        .then((r) => alive && setTours(r.data.data))
        .catch(() => alive && setFailed(true));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [filters, destination]);

  const set = (name) => (e) => setFilters((f) => ({ ...f, [name]: e.target.value }));
  const used = Object.values(filters).filter(Boolean).length;
  const clear = () => {
    setFilters(EMPTY);
    if (destination) setParams({});
  };

  let content;
  if (failed) {
    content = (
      <div className="sn-state" role="alert">
        <h2>The tours did not load</h2>
        <p>Check your connection, then try again.</p>
        <button type="button" className="sn-btn" onClick={() => setFilters((f) => ({ ...f }))}>
          Try again
        </button>
      </div>
    );
  } else if (tours === null) {
    content = <div className="sn-skel" style={{ height: 420 }} role="status" aria-label="Loading tours" />;
  } else if (tours.length === 0) {
    content = (
      <div className="sn-state">
        <h2>No tours match</h2>
        <p>Try another month or a wider price range, or plan the trip yourself.</p>
        <Link to="/itinerary" className="sn-btn">
          Plan a trip
        </Link>
      </div>
    );
  } else {
    content = (
      <div className="tiles long">
        {tours.map((t) => (
          <TourCard key={t._id} tour={t} />
        ))}
      </div>
    );
  }

  return (
    <>
      <Scene photo="rafting" title="Tours">
        <p>Trips you can join, with dates, prices and a day-by-day plan.</p>
      </Scene>
      <div className="sn-wrap sn-page">
        <button type="button" className="sn-btn ghost tour-filter-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <SlidersHorizontal size={20} aria-hidden="true" /> Filters{used > 0 && ` (${used})`}
        </button>

        <div className={`tour-filters ${open ? "open" : ""}`}>
          <div className="sn-field">
            <label htmlFor="t-month">Month</label>
            <select id="t-month" className="sn-input" value={filters.month} onChange={set("month")}>
              <option value="">Any month</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="sn-field">
            <label htmlFor="t-season">Season</label>
            <select id="t-season" className="sn-input" value={filters.season} onChange={set("season")}>
              <option value="">Any season</option>
              {["SPRING", "SUMMER", "AUTUMN", "WINTER"].map((s) => (
                <option key={s} value={s}>
                  {word(s)}
                </option>
              ))}
            </select>
          </div>
          <div className="sn-field">
            <label htmlFor="t-level">Difficulty</label>
            <select id="t-level" className="sn-input" value={filters.difficulty} onChange={set("difficulty")}>
              <option value="">Any level</option>
              {["EASY", "MODERATE", "CHALLENGING", "DIFFICULT"].map((s) => (
                <option key={s} value={s}>
                  {word(s)}
                </option>
              ))}
            </select>
          </div>
          <div className="sn-field" role="group" aria-labelledby="t-price">
            <span className="label" id="t-price">
              Price per person (₹)
            </span>
            <div className="tour-price">
              <input
                className="sn-input"
                type="number"
                min="0"
                inputMode="numeric"
                aria-label="Lowest price"
                placeholder="From"
                value={filters.minPrice}
                onChange={set("minPrice")}
              />
              <input
                className="sn-input"
                type="number"
                min="0"
                inputMode="numeric"
                aria-label="Highest price"
                placeholder="To"
                value={filters.maxPrice}
                onChange={set("maxPrice")}
              />
            </div>
          </div>
        </div>

        {(used > 0 || destination) && (
          <button type="button" className="sn-link tour-clear" onClick={clear}>
            Show all tours
          </button>
        )}
        {content}
      </div>
    </>
  );
};

export default TourListing;

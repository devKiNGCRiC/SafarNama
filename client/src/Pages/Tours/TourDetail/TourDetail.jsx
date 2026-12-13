import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { http } from "../../../config/api";
// NOT FINISHED: tour booking (see config/features.js)
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import toast from "react-hot-toast";
// import { BOOKING_ENABLED } from "../../../config/features";
import Loader from "../../../Components/Loader/Loader";
import ReviewsSection from "../../../features/reviews/components/ReviewsSection";
import Scene from "../../../Components/Scene/Scene";
import "./TourDetail.scss";

import { rupees } from "../../../utils/money";
const word = (s) => (s ? s[0] + s.slice(1).toLowerCase() : "");
const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const Cost = ({ tour }) => {
  const [date, setDate] = useState("");
  const [people, setPeople] = useState(1);
  // const { isAuthenticated } = useSelector((state) => state.auth); // tour booking
  // const navigate = useNavigate(); // tour booking

  const spots = (s) => s.maxParticipants - (s.bookedParticipants || 0);
  const dates = (tour.schedule || []).filter((s) => new Date(s.date) > new Date());
  const chosen = dates.find((s) => s.date === date);
  // before a date is chosen, or when none is listed, the calculator is not limited by one date
  const most = chosen ? spots(chosen) : dates.length ? Math.max(...dates.map(spots)) : 50;
  const group = tour.pricing.groupDiscount;
  const hasGroup = group?.minPeople && group?.percentage;
  const base = tour.pricing.adult * people;
  const off = hasGroup && people >= group.minPeople ? (base * group.percentage) / 100 : 0;

  const pickDate = (e) => {
    const next = dates.find((s) => s.date === e.target.value);
    setDate(e.target.value);
    if (next) setPeople((n) => Math.max(1, Math.min(n, spots(next))));
  };

  // NOT FINISHED: tour booking
  // const book = () => {
  //   if (!date) {
  //     toast.error("Choose a date first");
  //     return;
  //   }
  //   if (!isAuthenticated) {
  //     toast.error("Log in to book this tour");
  //     navigate("/auth", { state: { from: { pathname: `/tours/${tour._id}` } } });
  //     return;
  //   }
  //   navigate("/booking", {
  //     state: {
  //       tourId: tour._id,
  //       tourName: tour.name,
  //       selectedDate: date,
  //       participants: people,
  //       totalPrice: base - off,
  //       image: tour.images[0],
  //       destination: tour.destination?.name,
  //       duration: tour.duration.days,
  //       pricing: tour.pricing,
  //       userEmail: localStorage.getItem("userEmail"),
  //       userId: localStorage.getItem("userId"),
  //     },
  //   });
  // };

  return (
    <aside className="sn-panel tour-cost">
      <h2>What it costs</h2>
      <p className="tour-cost-price">
        <b>{rupees(tour.pricing.adult)}</b> per person
      </p>
      <div className="sn-field">
        <label htmlFor="tour-date">Date</label>
        <select id="tour-date" className="sn-input" value={date} onChange={pickDate} disabled={!dates.length}>
          <option value="">{dates.length ? "Choose a date" : "No dates yet"}</option>
          {dates.map((s) => (
            <option key={s.date} value={s.date} disabled={spots(s) < 1}>
              {formatDate(s.date)} ({spots(s) < 1 ? "full" : `${spots(s)} places left`})
            </option>
          ))}
        </select>
      </div>
      <div className="sn-field">
        <span className="label">People</span>
        <div className="tour-people">
          <button type="button" className="sn-btn ghost" aria-label="One person fewer" disabled={people <= 1} onClick={() => setPeople((n) => n - 1)}>
            <Minus size={20} />
          </button>
          <output aria-live="polite">{people}</output>
          <button
            type="button"
            className="sn-btn ghost"
            aria-label="One person more"
            disabled={people >= most}
            onClick={() => setPeople((n) => n + 1)}
          >
            <Plus size={20} />
          </button>
        </div>
        {hasGroup && !off && (
          <small>
            {group.percentage}% off for groups of {group.minPeople} or more
          </small>
        )}
      </div>
      <dl className="tour-sum">
        <div>
          <dt>
            {people} × {rupees(tour.pricing.adult)}
          </dt>
          <dd>{rupees(base)}</dd>
        </div>
        {off > 0 && (
          <div>
            <dt>Group discount, {group.percentage}%</dt>
            <dd>−{rupees(off)}</dd>
          </div>
        )}
        <div className="total">
          <dt>Total</dt>
          <dd>{rupees(base - off)}</dd>
        </div>
      </dl>
      {/* NOT FINISHED: tour booking
      <button type="button" className="sn-btn wide" onClick={book}>
        Book this tour
      </button>
      */}
      <p className="tour-soon">
        Online booking is not open yet.{" "}
        <Link to="/contact-Us" className="sn-link">
          Write to us
        </Link>{" "}
        to ask about this tour.
      </p>
    </aside>
  );
};

const Bullets = ({ title, items }) =>
  items?.length > 0 && (
    <div>
      <h2>{title}</h2>
      <ul className="tour-bullets">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );

const TourDetail = () => {
  const { id } = useParams();
  const [tour, setTour] = useState(null);
  const [problem, setProblem] = useState(false);

  useEffect(() => {
    let alive = true;
    setTour(null);
    setProblem(false);
    http
      .get(`/api/v1/tours/${id}`)
      .then((r) => alive && setTour(r.data.data))
      .catch(() => alive && setProblem(true));
    return () => {
      alive = false;
    };
  }, [id]);

  if (problem) {
    return (
      <div className="sn-wrap sn-page">
        <div className="sn-state" role="alert">
          <h1>We could not open this tour</h1>
          <p>It may have ended, or the link is incomplete.</p>
          <Link to="/tours" className="sn-btn">
            See all tours
          </Link>
        </div>
      </div>
    );
  }
  if (!tour) return <Loader />;

  const { days, nights } = tour.duration || {};
  const facts = [
    ["Length", days && `${days} ${days === 1 ? "day" : "days"}${nights ? `, ${nights} ${nights === 1 ? "night" : "nights"}` : ""}`],
    ["Group", tour.schedule?.[0]?.maxParticipants && `Up to ${tour.schedule[0].maxParticipants} people`],
    ["Level", word(tour.difficultyLevel)],
    ["Starts from", tour.startingLocation],
    ["Season", tour.season === "ALL" ? "All year" : word(tour.season)],
  ].filter(([, v]) => v);

  return (
    <article>
      <Scene
        size="tall"
        photos={tour.images}
        title={tour.name}
        crumbs={
          <nav className="sn-crumbs" aria-label="Breadcrumb">
            <Link to="/tours">Tours</Link>
            <span aria-hidden="true">/</span>
            <span>{tour.name}</span>
          </nav>
        }
      >
        {tour.destination?.name && (
          <p>
            In{" "}
            <Link to={`/destinations/${tour.destination._id}`} className="sn-link">
              {tour.destination.name}
            </Link>
          </p>
        )}
      </Scene>
      <div className="sn-wrap sn-page">
        <div className="tour-body">
          <div className="tour-main">
            <dl className="tour-facts">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <section>
              <h2>About this tour</h2>
              <p className="tour-prose">{tour.description}</p>
            </section>
            <Bullets title="Highlights" items={tour.highlights} />
            {tour.itinerary?.length > 0 && (
              <section>
                <h2>Day by day</h2>
                <ol className="tour-days">
                  {tour.itinerary.map((day) => (
                    <li key={day.day}>
                      <span className="sn-stone" aria-hidden="true">
                        <span className="cap">Day</span>
                        <span className="body">
                          <span className="num">{day.day}</span>
                        </span>
                      </span>
                      <div>
                        <h3 className={day.title ? "" : "sn-sr"}>{day.title || `Day ${day.day}`}</h3>
                        <p>{day.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {(tour.includes?.length > 0 || tour.excludes?.length > 0) && (
              <section className="tour-two">
                <Bullets title="Included" items={tour.includes} />
                <Bullets title="Not included" items={tour.excludes} />
              </section>
            )}
            <Bullets title="What you need" items={tour.prerequisites} />
          </div>
          <Cost tour={tour} />
        </div>
        <ReviewsSection kind="tour" targetId={id} />
      </div>
    </article>
  );
};

export default TourDetail;

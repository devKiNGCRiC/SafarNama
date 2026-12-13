import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Bookmark, Camera, Car, ExternalLink, Footprints, MapPin, Share2, Star } from "lucide-react";
import { http } from "../../config/api";
import { getSavedDestinations, saveDestination, unsaveDestination } from "../../api/profileRequest";
import ReviewsSection from "../../features/reviews/components/ReviewsSection";
import { reviewStats } from "../../features/reviews/utils/reviewStats";
import IndiaMap from "../../Components/Map/IndiaMap";
import Loader from "../../Components/Loader/Loader";
import StartCity from "../../Components/Place/StartCity";
import { driveDays, driveTime, tripFrom } from "../../utils/distance";
import useStartCity from "../../hooks/useStartCity";
import { buildSections, known, list } from "./sections";
import Scene from "../../Components/Scene/Scene";
import "./DestinationDetail.scss";

// The opening scene
const Title = ({ destination: d, reviews }) => {
  // live figures once the reviews below have loaded, the saved ones until then
  const { count, average } = reviews ? reviewStats(reviews) : { count: d.reviewCount || 0, average: (d.reviewAverage || 0).toFixed(1) };
  const [saved, setSaved] = useState(false);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      setSaved(false);
      return undefined;
    }
    let alive = true;
    getSavedDestinations()
      .then((r) => alive && setSaved(r.data.some((x) => x._id === d._id)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isAuthenticated, d._id]);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: d.name, url }).catch(() => {}); // closing the share sheet is not an error
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const toggleSaved = async () => {
    if (!isAuthenticated) {
      toast.error("Log in to save destinations");
      navigate("/auth", { state: { from: { pathname: window.location.pathname } } });
      return;
    }
    try {
      await (saved ? unsaveDestination(d._id) : saveDestination(d._id));
      setSaved(!saved);
      toast.success(saved ? "Removed from your saved places" : "Saved to your profile");
    } catch (error) {
      toast.error(error?.message || "Could not update your saved places");
    }
  };

  return (
    <Scene
      size="tall"
      photos={list(d.images)}
      title={d.name}
      crumbs={
        <nav className="sn-crumbs" aria-label="Breadcrumb">
          <Link to="/destinations">Destinations</Link>
          <span aria-hidden="true">/</span>
          <span>{d.name}</span>
        </nav>
      }
      action={
        <div className="dd-actions">
          <button type="button" className={`sn-btn ghost small ${saved ? "on" : ""}`} aria-pressed={saved} onClick={toggleSaved}>
            <Bookmark size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" /> {saved ? "Saved" : "Save"}
          </button>
          <button type="button" className="sn-btn ghost small" onClick={share}>
            <Share2 size={18} aria-hidden="true" /> Share
          </button>
          <Link to={`/safargram/destination/${d._id}`} className="sn-btn ghost small">
            <Camera size={18} aria-hidden="true" /> Traveller posts
          </Link>
        </div>
      }
    >
      <p className="dd-where">
        <span>
          <MapPin size={18} aria-hidden="true" /> {d.address}
        </span>
        {count > 0 && (
          <a href="#reviews" className="dd-rating">
            <Star size={18} fill="currentColor" aria-hidden="true" />
            <b>{average}</b> {count} {count === 1 ? "review" : "reviews"}
          </a>
        )}
      </p>
    </Scene>
  );
};

const Facts = ({ destination: d }) => {
  const a = d.accessibility || {};
  const months = list(d.bestTimeToVisit?.months);
  const access = [a.publicTransport && "public transport", a.parkingAvailable && "parking", a.wheelchairAccessible && "wheelchair access"];
  const rows = [
    ["Best time", [known(d.bestTimeToVisit?.season), months.length > 0 && `(${months.join(", ")})`].filter(Boolean).join(" ")],
    ["Typical stay", known(d.stats?.averageStayDuration)],
    ["Climate", known(d.weather?.climate)],
    [
      "Permits",
      list(d.permits)
        .map((p) => (p.required === false ? "Not needed" : p.name))
        .join(", "),
    ],
    ["Busy hours", list(d.stats?.peakHours).join(", ")],
    ["Quiet hours", list(d.stats?.quietHours).join(", ")],
    // only the positive answers: the database also says "false" when nobody has checked
    [
      "Access",
      access
        .filter(Boolean)
        .join(", ")
        .replace(/^./, (c) => c.toUpperCase()),
    ],
  ].filter(([, v]) => v);
  return (
    <dl className="dd-facts">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
};

const Aside = ({ destination: d }) => {
  const [city, setCity] = useStartCity();
  const trip = tripFrom(city, d);
  const days = trip?.minutes ? driveDays(trip.minutes) : null;
  return (
    <aside className="dd-aside">
      <div className="sn-panel">
        <h2>At a glance</h2>
        <Facts destination={d} />
        <Link to={`/tours?destination=${d._id}`} className="sn-btn wide">
          See tours here
        </Link>
        <Link to="/itinerary" className="sn-btn ghost wide">
          Plan a trip
        </Link>
      </div>
      {trip && (
        <div className="sn-panel dd-map">
          <h2>Where it is</h2>
          <IndiaMap places={[d]} label={`Map of India showing ${d.name}`} />
          {trip.byRoad ? (
            <div className="dd-trip">
              <p>
                <b>{trip.km.toLocaleString("en-IN")} km</b> by road from {city}
              </p>
              <p>
                <Car size={18} aria-hidden="true" /> About {driveTime(trip.minutes)} of driving{days && `, so plan ${days} days`}
              </p>
              {trip.gapKm >= 5 && (
                <p>
                  <Footprints size={18} aria-hidden="true" /> The road ends about {trip.gapKm} km away
                </p>
              )}
              <small>
                An estimate without stops; snow, rain and traffic add to it. Road data ©{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                  OpenStreetMap
                </a>{" "}
                contributors (
                <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">
                  report a mistake
                </a>
                )
              </small>
            </div>
          ) : (
            <p>
              <b>{trip.km.toLocaleString("en-IN")} km</b> from {city} in a straight line
            </p>
          )}
          <StartCity city={city} onChange={setCity} />
          <a
            className="sn-link"
            href={`https://www.google.com/maps/dir/?api=1&destination=${d.location.coordinates[1]},${d.location.coordinates[0]}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get road directions <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
      )}
    </aside>
  );
};

const DestinationDetail = () => {
  const { id } = useParams();
  const [destination, setDestination] = useState(null);
  const [problem, setProblem] = useState(null); // "missing" | "failed"
  const [attempt, setAttempt] = useState(0);
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    let alive = true;
    setDestination(null);
    setProblem(null);
    http
      .get(`/api/v1/destinations/${id}`)
      .then((r) => alive && setDestination(r.data.data))
      .catch((e) => alive && setProblem(e.response?.status === 404 ? "missing" : "failed"));
    return () => {
      alive = false;
    };
  }, [id, attempt]);

  if (problem) {
    const missing = problem === "missing";
    return (
      <div className="sn-wrap sn-page">
        <div className="sn-state" role="alert">
          <h1>{missing ? "We do not have that place" : "This place did not load"}</h1>
          <p>{missing ? "It may have been removed, or the link is incomplete." : "Check your connection and try again."}</p>
          {!missing && (
            <button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          )}
          <Link to="/destinations" className="sn-link">
            See all destinations
          </Link>
        </div>
      </div>
    );
  }
  if (!destination) return <Loader />;

  const sections = buildSections(destination);
  return (
    <article>
      <Title destination={destination} reviews={reviews} />
      <div className="sn-wrap dd">
        <nav className="dd-nav sn-chips" aria-label="On this page">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="sn-chip">
              {s.label}
            </a>
          ))}
          <a href="#reviews" className="sn-chip">
            Reviews
          </a>
        </nav>
        <div className="dd-body">
          <div className="dd-main">
            {sections.map((s) => (
              <React.Fragment key={s.id}>{s.body}</React.Fragment>
            ))}
            <div id="reviews">
              <ReviewsSection kind="destination" targetId={destination._id} onReviews={setReviews} />
            </div>
          </div>
          <Aside destination={destination} />
        </div>
      </div>
    </article>
  );
};

export default DestinationDetail;

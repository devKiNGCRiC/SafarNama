import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Map, Search, SlidersHorizontal } from "lucide-react";
import { http } from "../../config/api";
import { tripFrom } from "../../utils/distance";
import useStartCity from "../../hooks/useStartCity";
import DestinationCard from "../../Components/Place/DestinationCard";
import Scene from "../../Components/Scene/Scene";
import StartCity from "../../Components/Place/StartCity";
import "./AllDestination.scss";

const CATEGORIES = ["All", "Recommended", "Mountain", "Nature", "Park", "Beach"];
const SEASONS = ["Spring", "Summer", "Monsoon", "Autumn", "Winter"];

const SORTS = {
  popular: ["Most reviewed", (a, b) => (b.reviewCount || 0) - (a.reviewCount || 0) || (b.rating || 0) - (a.rating || 0)],
  rating: ["Highest rated", (a, b) => (b.reviewAverage || 0) - (a.reviewAverage || 0) || (b.reviewCount || 0) - (a.reviewCount || 0)],
  nearest: ["Nearest first", (a, b, city) => (tripFrom(city, a)?.km ?? 1e9) - (tripFrom(city, b)?.km ?? 1e9)],
  newest: ["Newest first", (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)],
  name: ["Name, A to Z", (a, b) => a.name.localeCompare(b.name)],
};

const has = (text, part) => (text || "").toLowerCase().includes(part.toLowerCase());

const AllDestinations = () => {
  const [params] = useSearchParams();
  const [destinations, setDestinations] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [city, setCity] = useStartCity();
  const [sort, setSort] = useState("popular");
  const [category, setCategory] = useState("All");
  const [season, setSeason] = useState("");
  // Links elsewhere open this page pre-filtered: ?q=Goa  ?location=Kashmir  ?activity=Trekking  ?season=Winter  ?category=Beach
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setQuery(params.get("q") || params.get("location") || "");
    setActivity(params.get("activity") || "");
    setSeason(params.get("season") || "");
    setCategory(params.get("category") || "All");
    if (params.get("activity") || params.get("season")) setMoreOpen(true); // keep the active filter visible so it can be cleared
  }, [params]);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    http
      .get("/api/v1/destinations")
      .then((r) => alive && setDestinations(r.data.data))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  // only offer activities that exist, plus the one a link asked for
  const activities = useMemo(() => {
    const names = new Set((destinations || []).flatMap((d) => (d.activities || []).map((a) => a.name)).filter(Boolean));
    if (activity) names.add(activity);
    return [...names].sort();
  }, [destinations, activity]);

  const shown = useMemo(
    () =>
      (destinations || [])
        .filter((d) => {
          const q = query.trim();
          if (q && ![d.name, d.address, d.description].some((t) => has(t, q))) return false;
          if (category !== "All" && ![].concat(d.category || []).includes(category)) return false;
          if (activity && !d.activities?.some((a) => has(a.name, activity))) return false;
          if (season && !has(d.bestTimeToVisit?.season, season)) return false;
          return true;
        })
        .sort((a, b) => SORTS[sort][1](a, b, city)),
    [destinations, query, category, activity, season, sort, city],
  );

  const filtered = query || category !== "All" || activity || season;
  const reset = () => {
    setQuery("");
    setCategory("All");
    setActivity("");
    setSeason("");
  };

  return (
    <>
      <Scene
        photo="spiti"
        title="Destinations"
        action={
          <Link to="/map" className="sn-btn yellow">
            <Map size={20} aria-hidden="true" /> See them on the map
          </Link>
        }
      >
        <p>Valleys, forests, beaches and parks across India, with what to do there and when to go.</p>
      </Scene>
      <div className="sn-wrap sn-page">
        <div className="dest-tools">
          <div className="sn-search">
            <Search size={20} aria-hidden="true" />
            <input
              className="sn-input"
              type="search"
              aria-label="Search destinations"
              placeholder="Search by name, state or district"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="button" className="sn-btn ghost dest-more" aria-expanded={moreOpen} onClick={() => setMoreOpen((v) => !v)}>
            <SlidersHorizontal size={20} aria-hidden="true" /> Filters
          </button>
          <div className={`dest-selects ${moreOpen ? "open" : ""}`}>
            <select className="sn-input" aria-label="Activity" value={activity} onChange={(e) => setActivity(e.target.value)}>
              <option value="">Any activity</option>
              {activities.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <select className="sn-input" aria-label="Best season" value={season} onChange={(e) => setSeason(e.target.value)}>
              <option value="">Any season</option>
              {SEASONS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select className="sn-input" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
              {Object.entries(SORTS).map(([key, [label]]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sn-chips" role="group" aria-label="Kind of place">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className="sn-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        {failed ? (
          <div className="sn-state" role="alert">
            <h2>The destinations did not load</h2>
            <p>Check your connection and try again.</p>
            <button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="dest-count">
              <p role="status">
                {destinations ? `${shown.length} ${shown.length === 1 ? "place" : "places"}` : "Loading places…"}
                {filtered && (
                  <button type="button" className="sn-link" onClick={reset}>
                    Clear filters
                  </button>
                )}
              </p>
              <StartCity city={city} onChange={setCity} />
            </div>
            {destinations && shown.length === 0 ? (
              <div className="sn-state">
                <h2>{filtered ? "Nothing matches those filters" : "No destinations yet"}</h2>
                <p>{filtered ? "Try a wider search, or clear the filters to see everything." : "New places will show up here."}</p>
              </div>
            ) : (
              <div className="tiles long">
                {destinations
                  ? shown.map((d) => <DestinationCard key={d._id} destination={d} from={city} />)
                  : [1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="sn-skel" />)}
              </div>
            )}
            {shown.some((d) => d.road) && (
              <p className="dest-credit">
                Road distances and driving times are estimates, without stops. Road data ©{" "}
                <a className="sn-link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                  OpenStreetMap
                </a>{" "}
                contributors.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default AllDestinations;

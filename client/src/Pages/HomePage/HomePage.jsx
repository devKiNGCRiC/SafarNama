import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Binoculars, Plus, Star, Tent, TreePine, Waves, Wind, MountainSnow } from "lucide-react";
import { http } from "../../config/api";
import { getAllReviews } from "../../api/reviewRequest";
import { getThreads } from "../../features/forum/api";
import { replyCountText } from "../../features/forum/utils/forumFormat";
import { FORUM_ENABLED } from "../../config/features";
import { kmFrom } from "../../utils/distance";
import useStartCity from "../../hooks/useStartCity";
import Hero from "../../Components/Home/Hero";
import DestinationCard from "../../Components/Place/DestinationCard";
import StartCity from "../../Components/Place/StartCity";
import IndiaMap from "../../Components/Map/IndiaMap";
import Subscribe from "../../Components/Subscribe/Subscribe";
import "./HomePage.scss";

const ACTIVITIES = [
  { name: "Trekking", to: "Trekking", icon: MountainSnow },
  { name: "River rafting", to: "Rafting", icon: Waves },
  { name: "Wildlife safaris", to: "Wildlife Safari", icon: Binoculars },
  { name: "Camping", to: "Camping", icon: Tent },
  { name: "Paragliding", to: "Paragliding", icon: Wind },
  { name: "Hiking", to: "Hiking", icon: TreePine },
];

const QUESTIONS = [
  {
    q: "When should I visit Spiti Valley?",
    a: "Late May to October, when the passes are open. May and June are mild; September and October bring clear skies. In winter the Manali side closes and only the road from Kinnaur stays open, weather permitting.",
  },
  {
    q: "How hard is the Kedarnath trek?",
    a: "Moderate: about 16 km one way from Gaurikund, with a steady climb. Give yourself time to adjust to the height. Ponies and helicopters are available locally if you would rather not walk. Check road and weather conditions before you set out.",
  },
  {
    q: "How do I reach the Valley of Flowers?",
    a: "It is in Chamoli district, Uttarakhand. You drive to Govindghat, walk to Ghangaria, and hike into the valley from there. It is usually open from June to October, and the flowers are at their best from mid-July to August.",
  },
  {
    q: "Do I need a permit to travel within India?",
    a: "For most places a photo ID is enough. Arunachal Pradesh, Nagaland, Mizoram and Manipur ask visitors for an Inner Line Permit, and some high passes and border areas need their own, so apply a few days early. Where we know about a permit, it is listed on the destination's page.",
  },
];

// Load once, and quietly keep `null` when it fails: the section simply is not shown.
const useLoad = (load) => {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    load()
      .then((d) => alive && setData(d))
      .catch(() => alive && setData([]));
    return () => {
      alive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
};

const HomePage = () => {
  const [city, setCity] = useStartCity();
  const featured = useLoad(() => http.get("/api/v1/destinations/featured").then((r) => r.data.data));
  const all = useLoad(() => http.get("/api/v1/destinations/map/filtered").then((r) => r.data.data));
  const reviews = useLoad(() => getAllReviews(6).then((r) => r.data.data));
  const threads = useLoad(() => (FORUM_ENABLED ? getThreads().then((r) => r.data.slice(0, 4)) : Promise.resolve([])));

  // Nearest first, so the picture changes with the starting city. Falls back to any places we have.
  const picks = useMemo(() => {
    const list = featured?.length ? featured : all;
    return list && [...list].sort((a, b) => (kmFrom(city, a) ?? 1e9) - (kmFrom(city, b) ?? 1e9)).slice(0, 6);
  }, [featured, all, city]);

  return (
    <>
      <Hero />

      {(picks === null || picks.length > 0) && (
        <section className="sn-section home-far">
          <div className="sn-wrap">
            <div className="sn-head">
              <div>
                <h2>How far will you go?</h2>
                <p>Places our editors picked, nearest first. The stones show the straight-line distance; roads are longer.</p>
              </div>
              <StartCity city={city} onChange={setCity} />
            </div>
            <div className="place-grid">
              {picks === null
                ? [1, 2, 3].map((n) => <div key={n} className="sn-skel" style={{ height: 320 }} />)
                : picks.map((d) => <DestinationCard key={d._id} destination={d} from={city} />)}
            </div>
            <p className="home-more">
              <Link to="/destinations" className="sn-btn ghost">
                See all destinations
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="sn-section pine">
        <div className="sn-wrap home-map">
          <div>
            <h2>From Ladakh to the Nicobars</h2>
            <p>Every stone on this map is a place you can read about: what to do there, when to go, what to pack and which permits you need.</p>
            <Link to="/map" className="sn-btn yellow">
              Open the full map
            </Link>
          </div>
          <IndiaMap places={all || []} link label="Map of India with our destinations" />
        </div>
      </section>

      <section className="sn-section paper">
        <div className="sn-wrap">
          <h2>What do you feel like doing?</h2>
          <ul className="home-activities">
            {ACTIVITIES.map(({ name, to, icon: Icon }) => (
              <li key={name}>
                <Link to={`/destinations?activity=${encodeURIComponent(to)}`}>
                  <Icon size={30} strokeWidth={1.6} aria-hidden="true" />
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sn-section home-plan">
        <div className="sn-wrap">
          <div>
            <h2>Tell us your days. Get a day-by-day plan.</h2>
            <p>The planner strings destinations into a route you can edit, save and share. It is free.</p>
          </div>
          <Link to="/itinerary" className="sn-btn">
            Plan a trip
          </Link>
        </div>
      </section>

      {threads?.length > 0 && (
        <section className="sn-section paper">
          <div className="sn-wrap home-split">
            <div>
              <h2>Ask someone who has been there</h2>
              <p>Roads, stays, weather, permits: other travellers answer in the forum.</p>
              <Link to="/forum" className="sn-btn ghost">
                Go to the forum
              </Link>
            </div>
            <ul className="home-threads">
              {threads.map((t) => (
                <li key={t._id}>
                  <Link to={`/forum/${t._id}`}>
                    <strong>{t.title}</strong>
                    <span>
                      {replyCountText(t.replyCount)} to {t.author?.username || "a former member"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {reviews?.length > 0 && (
        <section className="sn-section">
          <div className="sn-wrap">
            <h2>What travellers wrote</h2>
            <ul className="home-reviews">
              {reviews.map((r) => (
                <li key={r._id}>
                  <span className="home-stars" aria-label={`${r.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={18} fill={n <= r.rating ? "currentColor" : "none"} aria-hidden="true" />
                    ))}
                  </span>
                  <blockquote>{r.reviewText}</blockquote>
                  <p>
                    <b>{r.username}</b>
                    {r.productId?.name && <> on {r.productId.name}</>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="sn-section paper">
        <div className="sn-wrap home-split">
          <div>
            <h2>Before you go</h2>
            <p>
              Short answers to what people ask most. For anything else, <Link to="/contact-Us" className="sn-link">write to us</Link>.
            </p>
          </div>
          <div className="sn-faq">
            {QUESTIONS.map(({ q, a }) => (
              <details key={q} name="home-faq">
                <summary>
                  {q} <Plus size={22} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Subscribe />
    </>
  );
};

export default HomePage;

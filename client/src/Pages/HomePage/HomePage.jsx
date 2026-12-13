import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Binoculars,
  BookOpen,
  CalendarDays,
  CloudRain,
  Compass,
  Flower2,
  Globe,
  HandHeart,
  Landmark,
  Leaf,
  MapPinned,
  Mountain,
  MountainSnow,
  Plus,
  Route,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Tent,
  TreePine,
  Trees,
  Umbrella,
  Users,
  Waves,
  Wheat,
  Wind,
} from "lucide-react";
import { http } from "../../config/api";
import { getAllReviews } from "../../api/reviewRequest";
import { getThreads } from "../../features/forum/api";
import { replyCountText } from "../../features/forum/utils/forumFormat";
import { getEvents } from "../../features/events/api";
import { dateBadge } from "../../features/events/utils/eventFormat";
import { getPhotos } from "../../features/gallery/api";
import { getStories, readMinutes } from "../Blog/story";
import { EVENTS_ENABLED, FORUM_ENABLED, GALLERY_ENABLED } from "../../config/features";
import { kmFrom } from "../../utils/distance";
import { groupByState } from "../../utils/states";
import { RITUS, rituOn } from "../../utils/ritu";
import useStartCity from "../../hooks/useStartCity";
import usePublicStats from "../../Components/Home/usePublicStats";
import Hero from "../../Components/Home/Hero";
import Photo from "../../Components/common/Photo";
import Wordmark from "../../Components/common/Wordmark";
import DestinationCard from "../../Components/Place/DestinationCard";
import StartCity from "../../Components/Place/StartCity";
import IndiaMap from "../../Components/Map/IndiaMap";
import india from "../../Components/Map/india-paths.json";
import Subscribe from "../../Components/Subscribe/Subscribe";
import whyPhoto from "../../Assets/why-safarnama.webp";
import "./HomePage.scss";

const STATES = india.states.map((s) => s.name);

const DOORS = [
  { to: "/destinations", title: "Explore destinations", text: "Valleys, forests, forts and beaches", icon: Compass },
  { to: "/itinerary", title: "Plan your yatra", text: "A day-by-day route, made for you", icon: Route },
  { to: "/safargram", title: "Join SafarGram", text: "Photos and stories from the road", icon: Sparkles },
];

// What Indian lorries have always said to the car behind
const SIGNS = ["Horn OK please", "शुभ यात्रा", "Use dipper at night", "फिर मिलेंगे", "Awaaz do", "धीरे चलें", "Keep distance", "यात्रा मंगलमय हो"];

const CATEGORIES = [
  { name: "All", icon: Globe },
  { name: "Recommended", icon: Star },
  { name: "Mountain", icon: Mountain },
  { name: "Nature", icon: Leaf },
  { name: "Park", icon: Trees },
  { name: "Beach", icon: Umbrella },
];

const ACTIVITIES = [
  { name: "Trekking", to: "Trekking", text: "Find trails", icon: MountainSnow },
  { name: "River rafting", to: "Rafting", text: "Find rapids", icon: Waves },
  { name: "Wildlife safari", to: "Wildlife Safari", text: "Find parks", icon: Binoculars },
  { name: "Camping", to: "Camping", text: "Find campsites", icon: Tent },
  { name: "Paragliding", to: "Paragliding", text: "Find launch sites", icon: Wind },
  { name: "Hiking", to: "Hiking", text: "Find easy walks", icon: TreePine },
];

const RITU_ICONS = { Vasant: Flower2, Grishma: Sun, Varsha: CloudRain, Sharad: Wheat, Hemant: Wind, Shishir: Snowflake };

const REASONS = [
  { title: "Travel lightly", text: "Places chosen for their nature and culture, with eco-guides on how to leave them as you found them.", icon: Leaf },
  { title: "The real India", text: "Trip stories, photos and tips from people who have walked the trail, not from a brochure.", icon: HandHeart },
  { title: "Know before you go", text: "Permits, best months, safety notes and what to pack, wherever we have them.", icon: MapPinned },
  { title: "Free to explore", text: "Browse, plan and join in at no cost. You do not need an account to look around.", icon: Landmark },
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
  {
    q: "How do I choose the right place for me?",
    a: "Start with your days and the month you can travel. Filter destinations by season and activity, or tell the trip planner what you enjoy and it will suggest a route you can change.",
  },
];

// Load once, and quietly keep an empty list when it fails: the section simply is not shown.
const useLoad = (load) => {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    load()
      .then((d) => alive && setData(d || []))
      .catch(() => alive && setData([]));
    return () => {
      alive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
};
const off = () => Promise.resolve([]);

const Stars = ({ rating }) => (
  <span className="home-stars" role="img" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} size={18} fill={n <= rating ? "currentColor" : "none"} aria-hidden="true" />
    ))}
  </span>
);

const HomePage = () => {
  const [city, setCity] = useStartCity();
  const [category, setCategory] = useState("All");
  const stats = usePublicStats();
  const featured = useLoad(() => http.get("/api/v1/destinations/featured").then((r) => r.data.data));
  const all = useLoad(() => http.get("/api/v1/destinations/map/filtered").then((r) => r.data.data));
  const reviews = useLoad(() => getAllReviews(6).then((r) => r.data.data));
  const stories = useLoad(() => getStories().then((s) => s.slice(0, 3)));
  const events = useLoad(() => (EVENTS_ENABLED ? getEvents().then((r) => r.data.slice(0, 3)) : off()));
  const threads = useLoad(() => (FORUM_ENABLED ? getThreads().then((r) => r.data.slice(0, 4)) : off()));
  const photos = useLoad(() => (GALLERY_ENABLED ? getPhotos().then((r) => r.data.slice(0, 5)) : off()));
  const now = rituOn();

  // Nearest first, so the picture changes with the starting city. Falls back to any places we have.
  const picks = useMemo(() => {
    if (!featured || !all) return null;
    const list = category === "All" ? (featured.length ? featured : all) : all.filter((d) => [].concat(d.category || []).includes(category));
    return [...list].sort((a, b) => (kmFrom(city, a) ?? 1e9) - (kmFrom(city, b) ?? 1e9)).slice(0, 6);
  }, [featured, all, city, category]);

  // full rows of four (two on phones); fewer than four states are shown as they are
  const states = useMemo(() => {
    const list = groupByState(all || [], STATES);
    return list.length < 4 ? list : list.slice(0, list.length < 8 ? 4 : 8);
  }, [all]);

  const totals = stats && [
    [stats.destinations, "destinations", MapPinned],
    [stats.tours, "tours", Route],
    [stats.blogs, "travel stories", BookOpen],
    [stats.travellers, "travellers", Users],
  ].filter(([n]) => n > 0);

  return (
    <>
      <Hero />
      <div className="sn-trim" />

      <section className="home-doors">
        <div className="sn-wrap">
          <ul className="doors">
            {DOORS.map(({ to, title, text, icon: Icon }) => (
              <li key={to}>
                <Link to={to}>
                  <span className="door-icon">
                    <Icon size={34} aria-hidden="true" />
                  </span>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </Link>
              </li>
            ))}
          </ul>
          {totals?.length > 0 && (
            <dl className="meter" aria-label="SafarNama so far">
              {totals.map(([n, label, Icon]) => (
                <div key={label}>
                  <dd>
                    {[...String(n).padStart(3, "0")].map((digit, i) => (
                      <span key={i} aria-hidden="true">
                        {digit}
                      </span>
                    ))}
                    <span className="sn-sr">{n}</span>
                  </dd>
                  <dt>
                    <Icon size={18} aria-hidden="true" /> {label}
                  </dt>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <div className="home-signs" aria-hidden="true">
        <div>
          {[0, 1].map((half) => (
            <ul key={half}>
              {SIGNS.map((s) => (
                <li key={s}>
                  {s} <Flower2 size={22} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {(picks === null || all.length > 0) && (
        <section className="sn-section home-far">
          <div className="sn-wrap">
            <div className="sn-head">
              <div>
                <h2>How far will you go?</h2>
                <p>Nearest first. The milestones show the straight-line distance; roads are longer.</p>
              </div>
              <StartCity city={city} onChange={setCity} />
            </div>
            <div className="sn-chips home-cats" role="group" aria-label="Kind of place">
              {CATEGORIES.map(({ name, icon: Icon }) => (
                <button key={name} type="button" className="sn-chip" aria-pressed={category === name} onClick={() => setCategory(name)}>
                  <Icon size={18} aria-hidden="true" /> {name}
                </button>
              ))}
            </div>
            <div className="place-grid">
              {picks === null ? (
                [1, 2, 3].map((n) => <div key={n} className="sn-skel" style={{ height: 320 }} />)
              ) : picks.length ? (
                picks.map((d) => <DestinationCard key={d._id} destination={d} from={city} />)
              ) : (
                <p className="sn-note">No places of this kind yet. Try another one.</p>
              )}
            </div>
            <p className="home-more">
              <Link to="/destinations" className="sn-btn">
                See all destinations
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="home-adventure">
        <div className="sn-wrap">
          <h2>Adventure awaits</h2>
          <ul className="tiles">
            {ACTIVITIES.map(({ name, to, text, icon: Icon }) => (
              <li key={name}>
                <Link to={`/destinations?activity=${encodeURIComponent(to)}`}>
                  <Icon size={44} strokeWidth={1.8} aria-hidden="true" />
                  <h3>{name}</h3>
                  <span>{text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="sn-trim" />
      <section className="sn-section dark sn-jaali">
        <div className="sn-wrap home-map">
          <div>
            <h2>From Ladakh to the Nicobars</h2>
            <p>Every milestone on this map is a place you can read about: what to do there, when to go, what to pack and which permits you need.</p>
            <Link to="/map" className="sn-btn yellow">
              <MapPinned size={20} aria-hidden="true" /> Open the full map
            </Link>
          </div>
          <IndiaMap places={all || []} link label="Map of India with our destinations" />
        </div>
      </section>
      <div className="sn-trim" />

      {states.length > 1 && (
        <section className="sn-section home-states">
          <div className="sn-wrap">
            <h2>A new India in every state</h2>
            <p className="home-sub">New food, new language, new sky. Step through a window.</p>
            <ul className="windows">
              {states.map(({ name, places }) => (
                <li key={name}>
                  <Link to={`/destinations?location=${encodeURIComponent(name)}`}>
                    <span className="window">
                      <Photo src={places[0].images?.[0]} alt="" />
                    </span>
                    <h3>{name}</h3>
                    <span>
                      {places.length} {places.length === 1 ? "place" : "places"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="sn-section home-ritu">
        <div className="sn-wrap">
          <h2>India has six seasons</h2>
          <p className="home-sub">Our old calendar counts six ritus, not four. Pick one and see where to go.</p>
          <ul className="ritus">
            {RITUS.map((r) => {
              const Icon = RITU_ICONS[r.name];
              return (
                <li key={r.name} className={r.name.toLowerCase()}>
                  <Link to={`/destinations?season=${r.season}`}>
                    {r === now && <span className="ritu-now">Now</span>}
                    <Icon size={40} strokeWidth={1.8} aria-hidden="true" />
                    <h3>
                      <span lang="hi">{r.hindi}</span> {r.name}
                    </h3>
                    <strong>{r.months}</strong>
                    <p>{r.text}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="sn-section home-plan">
        <div className="sn-wrap">
          <div className="ticket">
            <div className="ticket-main">
              <p className="ticket-top">
                <span lang="hi">यात्रा टिकट</span> <span>Journey ticket</span>
              </p>
              <h2>Tell us your days. Get a day-by-day plan.</h2>
              <ol>
                <li>
                  <b>Days and month</b> How long you have, and when
                </li>
                <li>
                  <b>Pace and interests</b> Slow or packed, treks or temples
                </li>
                <li>
                  <b>Your route</b> Change it, save it, go
                </li>
              </ol>
            </div>
            <div className="ticket-stub">
              <dl>
                <div>
                  <dt>From</dt>
                  <dd>{city}</dd>
                </div>
                <div>
                  <dt>To</dt>
                  <dd>Anywhere</dd>
                </div>
                <div>
                  <dt>Fare</dt>
                  <dd>Free</dd>
                </div>
              </dl>
              <Link to="/itinerary" className="sn-btn">
                Plan a trip
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sn-section home-why">
        <div className="sn-wrap">
          <figure>
            <img src={whyPhoto} width="766" height="816" loading="lazy" alt="A traveller with arms open to the sky among areca palms, and crouching on a sandbank to take a photo" />
          </figure>
          <div>
            <h2>
              Why <Wordmark />
            </h2>
            <ul>
              {REASONS.map(({ title, text, icon: Icon }) => (
                <li key={title}>
                  <span>
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {stories?.length > 0 && (
        <section className="sn-section home-stories">
          <div className="sn-wrap">
            <div className="sn-head">
              <div>
                <h2>Tales from the road</h2>
                <p>Trips written up by the people who took them.</p>
              </div>
              <Link to="/blogs" className="sn-btn yellow">
                Read more stories
              </Link>
            </div>
            <ul className="tales">
              {stories.map((s) => (
                <li key={s._id}>
                  <Link to={`/blog/${s._id}`}>
                    <Photo src={s.image} alt="" />
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.excerpt || s.description}</p>
                      <span>
                        <b>{s.user?.username || "A former member"}</b>, {readMinutes(s.description)} min read
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {photos?.length > 2 && (
        <section className="sn-section home-photos">
          <div className="sn-wrap">
            <h2>Seen on the way</h2>
            <p className="home-sub">Photos shared by travellers. Hang yours here too.</p>
          </div>
          <ul className="washing-line">
            {photos.map((p) => (
              <li key={p._id}>
                <Link to={`/gallery/${p._id}`}>
                  <Photo src={p.url} alt={p.caption || "Traveller photo"} />
                  <span>{p.caption || p.location || `By ${p.owner?.username || "a traveller"}`}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="sn-wrap home-more">
            <Link to="/gallery" className="sn-btn ghost">
              Open the gallery
            </Link>
          </p>
        </section>
      )}

      {(events?.length > 0 || threads?.length > 0) && (
        <section className="sn-section home-chaupal">
          <div className="sn-wrap">
            <h2>
              The chaupal <span lang="hi">चौपाल</span>
            </h2>
            <p className="home-sub">The village square, where people meet and ask each other things.</p>
            <div className="chaupal">
              {threads?.length > 0 && (
                <div className="sn-panel">
                  <h3>Ask someone who has been there</h3>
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
                  <Link to="/forum" className="sn-btn small">
                    Go to the forum
                  </Link>
                </div>
              )}
              {events?.length > 0 && (
                <div className="sn-panel">
                  <h3>Coming up</h3>
                  <ul className="home-events">
                    {events.map((e) => {
                      const d = dateBadge(e.startDate);
                      return (
                        <li key={e._id}>
                          <Link to={`/events/${e._id}`}>
                            <span className="leafcal">
                              <small>{d.month}</small>
                              <b>{d.day}</b>
                            </span>
                            <span>
                              <strong>{e.title}</strong>
                              {e.venue && <span>{e.venue}</span>}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <Link to="/events" className="sn-btn small">
                    <CalendarDays size={18} aria-hidden="true" /> All events
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {reviews?.length > 0 && (
        <section className="sn-section home-post">
          <div className="sn-wrap">
            <h2>Postcards from travellers</h2>
            <ul className="postcards">
              {reviews.map((r) => (
                <li key={r._id}>
                  <div>
                    <Stars rating={r.rating} />
                    <blockquote>{r.reviewText}</blockquote>
                    <p>
                      <b>{r.username}</b>
                      {r.productId?.name && <> from {r.productId.name}</>}
                    </p>
                  </div>
                  <span className="stamp" aria-hidden="true">
                    <MountainSnow size={30} />
                    <small>SafarNama</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="sn-section home-ask">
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

      <section className="home-tailgate">
        <div className="tailgate">
          <p className="tail-top" aria-hidden="true">
            <span>Horn</span> <b>OK</b> <span>Please</span>
          </p>
          <blockquote>
            If you don&rsquo;t suffer in Safar,
            <br /> then your Safar is Sifar.
          </blockquote>
          <div className="tail-low" aria-hidden="true">
            <i />
            <span lang="hi">फिर मिलेंगे</span>
            <i />
          </div>
        </div>
      </section>

      <Subscribe />
    </>
  );
};

export default HomePage;

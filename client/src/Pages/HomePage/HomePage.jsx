import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Binoculars,
  CalendarDays,
  Camera,
  CloudRain,
  Compass,
  Flower2,
  Globe,
  HandHeart,
  Landmark,
  Leaf,
  MapPin,
  MapPinned,
  Mountain,
  MountainSnow,
  Plus,
  Route,
  Snowflake,
  Star,
  Sun,
  Tent,
  TreePine,
  Trees,
  Umbrella,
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
import Road from "../../Components/Home/Road";
import Photo from "../../Components/common/Photo";
import Wordmark from "../../Components/common/Wordmark";
import StartCity from "../../Components/Place/StartCity";
import IndiaMap from "../../Components/Map/IndiaMap";
import india from "../../Components/Map/india-paths.json";
import Subscribe from "../../Components/Subscribe/Subscribe";
import whyPhoto from "../../Assets/why-safarnama.webp";
import flowersPhoto from "../../Assets/india/flowers-900.webp";
import flowersWide from "../../Assets/india/flowers-1920.webp";
import raftingPhoto from "../../Assets/india/rafting-900.webp";
import rhinoPhoto from "../../Assets/india/rhino-900.webp";
import campingPhoto from "../../Assets/india/camping-900.webp";
import paraglidingPhoto from "../../Assets/india/paragliding-900.webp";
import rootPhoto from "../../Assets/india/root-bridge-900.webp";
import spitiPhoto from "../../Assets/india/spiti-900.webp";
import mountainsPhoto from "../../Assets/india/mountains-900.webp";
import tharPhoto from "../../Assets/india/thar-900.webp";
import camelPhoto from "../../Assets/india/camel-900.webp";
import camelWide from "../../Assets/india/camel-1920.webp";
import "./HomePage.scss";

const STATES = india.states.map((s) => s.name);

const GATES = [
  { to: "/destinations", title: "Explore destinations", text: "Valleys, forests, forts and beaches", icon: Compass },
  { to: "/itinerary", title: "Plan your yatra", text: "A day-by-day route, made for you", icon: Route },
  { to: "/safargram", title: "Join SafarGram", text: "Photos and stories from the road", icon: Camera },
];

const CATEGORIES = [
  { name: "All", icon: Globe },
  { name: "Recommended", icon: Star },
  { name: "Mountain", icon: Mountain },
  { name: "Nature", icon: Leaf },
  { name: "Park", icon: Trees },
  { name: "Beach", icon: Umbrella },
];

// `to` is the activity name stored on destinations
const ACTIVITIES = [
  { name: "Trekking", to: "Trekking", text: "Walk into the Valley of Flowers", photo: flowersPhoto, icon: MountainSnow },
  { name: "River rafting", to: "Rafting", text: "Ride the Beas at Manali", photo: raftingPhoto, icon: Waves },
  { name: "Wildlife safari", to: "Wildlife Safari", text: "Meet the one-horned rhino", photo: rhinoPhoto, icon: Binoculars },
  { name: "Camping", to: "Camping", text: "Wake up at Triund", photo: campingPhoto, icon: Tent },
  { name: "Paragliding", to: "Paragliding", text: "Fly over the hills of Bir", photo: paraglidingPhoto, icon: Wind },
  { name: "Hiking", to: "Hiking", text: "Cross a living root bridge", photo: rootPhoto, icon: TreePine },
];

const STOPS = ["Rishikesh", "Badrinath", "Mana Village", "Valley of Flowers", "Hemkund Sahib"];

const RITU_LOOK = {
  Vasant: { icon: Flower2, photo: paraglidingPhoto },
  Grishma: { icon: Sun, photo: spitiPhoto },
  Varsha: { icon: CloudRain, photo: rootPhoto },
  Sharad: { icon: Wheat, photo: campingPhoto },
  Hemant: { icon: Wind, photo: tharPhoto },
  Shishir: { icon: Snowflake, photo: mountainsPhoto },
};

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

// Every section opens the same way: title, one line, and at most one button
const Head = ({ title, children, action }) => (
  <div className="sn-head home-head">
    <div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
    {action}
  </div>
);

// A photo card with the distance on a small kilometre stone
const PlaceTile = ({ place: d, from }) => {
  const km = kmFrom(from, d);
  return (
    <Link to={`/destinations/${d._id}`} className="tile">
      <Photo src={d.images?.[0]} alt="" />
      {km !== null && (
        <span className="sn-stone" aria-label={`${km} km from ${from} in a straight line`}>
          <span className="cap">{from}</span>
          <span className="body">
            <b>{km.toLocaleString("en-IN")}</b> km
          </span>
        </span>
      )}
      <span className="tile-text">
        <h3>{d.name}</h3>
        <span>
          <MapPin size={17} aria-hidden="true" /> {d.address}
        </span>
        {d.reviewCount > 0 && (
          <span>
            <Star size={17} fill="currentColor" aria-hidden="true" /> {d.reviewAverage.toFixed(1)} from {d.reviewCount} {d.reviewCount === 1 ? "review" : "reviews"}
          </span>
        )}
      </span>
    </Link>
  );
};

// Where there is no mouse to hover with, the doors open as they scroll into view.
const useOpenDoors = (count) => {
  const list = useRef(null);
  useEffect(() => {
    if (!count || !window.matchMedia("(hover: none)").matches) return undefined;
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.filter((e) => e.isIntersecting).forEach((e) => {
          e.target.classList.add("open");
          watcher.unobserve(e.target);
        }),
      { threshold: 0.75 },
    );
    list.current?.querySelectorAll("a").forEach((a) => watcher.observe(a));
    return () => watcher.disconnect();
  }, [count]);
  return list;
};

const HomePage = () => {
  const [city, setCity] = useStartCity();
  const [category, setCategory] = useState("All");
  const [activity, setActivity] = useState(0);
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

  // full rows only: three across on a computer, two on a phone
  const states = useMemo(() => {
    const list = groupByState(all || [], STATES);
    return list.length < 3 ? list : list.slice(0, list.length < 6 ? 3 : 6);
  }, [all]);
  const doors = useOpenDoors(states.length);

  const totals = stats && [
    [stats.destinations, "destinations"],
    [stats.tours, "tours"],
    [stats.blogs, "travel stories"],
    [stats.travellers, "travellers"],
  ].filter(([n]) => n > 0);

  return (
    <>
      <Hero />

      {/* One day on the road: before dawn, sunrise, noon, a golden afternoon, sunset, night */}
      <div className="yatra fort">
        <Road />
        <section className="sn-section dark home-first" data-road>
          <div className="sn-wrap">
            <ul className="gates">
              {GATES.map(({ to, title, text, icon: Icon }) => (
                <li key={to}>
                  <Link to={to}>
                    <span className="jewel">
                      <Icon size={30} aria-hidden="true" />
                    </span>
                    <span>
                      <h2>{title}</h2>
                      <p>{text}</p>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {totals?.length > 0 && (
              <dl className="totals" aria-label="SafarNama so far">
                {totals.map(([n, label]) => (
                  <div key={label}>
                    <dd>{n.toLocaleString("en-IN")}</dd>
                    <dt>{label}</dt>
                  </div>
                ))}
              </dl>
            )}
            <Head title="Adventure awaits">Pick the way you like to travel, and see where India does it best.</Head>
            <ul className="panels">
              {ACTIVITIES.map(({ name, to, text, photo, icon: Icon }, i) => (
                <li key={name} className={i === activity ? "on" : ""}>
                  <Link to={`/destinations?activity=${encodeURIComponent(to)}`} onMouseEnter={() => setActivity(i)} onFocus={() => setActivity(i)}>
                    <img src={photo} alt="" loading="lazy" />
                    <span className="panel-side" aria-hidden="true">
                      {name}
                    </span>
                    <Icon size={26} aria-hidden="true" />
                    <span className="panel-text">
                      <h3>{name}</h3>
                      <span>{text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {(picks === null || all.length > 0) && (
          <section className="sn-section home-discover" data-road>
            <div className="sn-wrap">
              <Head
                title={
                  <>
                    Discover <Wordmark /> destinations
                  </>
                }
              >
                Nearest to you first. The stones show the distance in a straight line; roads are longer.
              </Head>
              <div className="discover-bar">
                <div className="sn-chips" role="group" aria-label="Kind of place">
                  {CATEGORIES.map(({ name, icon: Icon }) => (
                    <button key={name} type="button" className="sn-chip" aria-pressed={category === name} onClick={() => setCategory(name)}>
                      <Icon size={18} aria-hidden="true" /> {name}
                    </button>
                  ))}
                </div>
                <StartCity city={city} onChange={setCity} />
              </div>
              <div className={`tiles ${picks === null || picks.length === 6 ? "six" : ""}`}>
                {picks === null ? (
                  [1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="sn-skel" />)
                ) : picks.length ? (
                  picks.map((d) => <PlaceTile key={d._id} place={d} from={city} />)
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

        {states.length > 1 && (
          <section className="sn-section home-states" data-road>
            <div className="sn-wrap">
              <Head title="Open a door to a state">New food, new language, new sky behind every one.</Head>
              <ul className="royal-doors" ref={doors}>
                {states.map(({ name, places }) => (
                  <li key={name}>
                    <Link to={`/destinations?location=${encodeURIComponent(name)}`}>
                      <span className="arch">
                        <span>
                          <Photo src={places[0].images?.[0]} alt="" />
                          <i />
                          <i />
                        </span>
                      </span>
                      <span className="plate">
                        <h3>{name}</h3>
                        <span>
                          {places.length} {places.length === 1 ? "place" : "places"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="sn-section home-mapband" data-road>
          <div className="sn-wrap home-map">
            <div>
              <h2>From Ladakh to the Nicobars</h2>
              <p>Every milestone on this map is a place you can read about: what to do there, when to go, what to pack and which permits you need.</p>
              <Link to="/map" className="sn-btn">
                <MapPinned size={20} aria-hidden="true" /> Open the full map
              </Link>
            </div>
            <IndiaMap places={all || []} link label="Map of India with our destinations" />
          </div>
        </section>

        <section className="sn-section home-ritu" data-road>
          <div className="sn-wrap">
            <Head title="India has six seasons">Our old calendar counts six ritus, not four. Pick one and see where to go.</Head>
            <ul className="ritus">
              {RITUS.map((r) => {
                const { icon: Icon, photo } = RITU_LOOK[r.name];
                return (
                  <li key={r.name} className={r === now ? "now" : ""}>
                    <Link to={`/destinations?season=${r.season}`} className="arch">
                      <span>
                        <img src={photo} alt="" loading="lazy" />
                        <span className="ritu-text">
                          {r === now && <span className="ritu-now">Now</span>}
                          <span className="ritu-name" lang="hi">
                            {r.hindi}
                          </span>
                          <h3>
                            <Icon size={20} aria-hidden="true" /> {r.name}
                          </h3>
                          <strong>{r.months}</strong>
                          <span>{r.text}</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="cinema home-route" data-road>
          <img src={flowersWide} srcSet={`${flowersPhoto} 900w, ${flowersWide} 1600w`} sizes="100vw" alt="" loading="lazy" />
          <div className="sn-wrap">
            <h2>One road, five stops</h2>
            <p>Rishikesh to Hemkund Sahib, travelled solo in July 2024 without a guide.</p>
            <ol>
              {STOPS.map((stop) => (
                <li key={stop}>{stop}</li>
              ))}
            </ol>
            <p>Now yours. Tell us your days, your month and what you enjoy, and get a day-by-day plan you can change and save. It is free.</p>
            <Link to="/itinerary" className="sn-btn">
              <Route size={20} aria-hidden="true" /> Plan your own route
            </Link>
          </div>
        </section>

        <div className="afternoon">
          <section className="sn-section home-why" data-road>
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
                      <span className="jewel">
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
            <section className="sn-section home-stories" data-road>
              <div className="sn-wrap">
                <Head
                  title="Tales from the road"
                  action={
                    <Link to="/blogs" className="sn-btn">
                      Read more stories
                    </Link>
                  }
                >
                  Trips written up by the people who took them.
                </Head>
                <div className="tiles tales">
                  {stories.map((s) => (
                    <Link key={s._id} to={`/blog/${s._id}`} className="tile">
                      <Photo src={s.image} alt="" />
                      <span className="tile-text">
                        <h3>{s.title}</h3>
                        <span className="tale-line">{s.excerpt || s.description}</span>
                        <span>
                          {s.user?.username || "A former member"}, {readMinutes(s.description)} min read
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {photos?.length > 2 && (
            <section className="sn-section home-photos" data-road>
              <div className="sn-wrap">
                <Head
                  title="Seen on the way"
                  action={
                    <Link to="/gallery" className="sn-btn">
                      Open the gallery
                    </Link>
                  }
                >
                  Photos shared by travellers. Add yours to the reel.
                </Head>
              </div>
              <ul className="film-strip">
                {photos.map((p) => (
                  <li key={p._id}>
                    <Link to={`/gallery/${p._id}`}>
                      <Photo src={p.url} alt={p.caption || "Traveller photo"} />
                      <span>{p.caption || p.location || `By ${p.owner?.username || "a traveller"}`}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(events?.length > 0 || threads?.length > 0) && (
            <section className="sn-section home-chaupal" data-road>
              <div className="sn-wrap">
                <Head
                  title={
                    <>
                      The chaupal <span lang="hi">चौपाल</span>
                    </>
                  }
                >
                  The village square, where people meet and ask each other things.
                </Head>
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
            <section className="sn-section home-post" data-road>
              <div className="sn-wrap">
                <Head title="What travellers say" />
                <ul className="letters">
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
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <section className="sn-section home-ask" data-road>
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
        </div>

        <section className="cinema home-motto" data-road>
          <img src={camelWide} srcSet={`${camelPhoto} 900w, ${camelWide} 1920w`} sizes="100vw" alt="" loading="lazy" />
          <blockquote className="sn-wrap">
            If you don&rsquo;t suffer in Safar,
            <br /> then your Safar is Sifar.
          </blockquote>
        </section>

        <Subscribe />
      </div>
    </>
  );
};

export default HomePage;

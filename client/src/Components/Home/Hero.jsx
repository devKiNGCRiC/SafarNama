import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Castle, MapPin, MountainSnow, Pause, Play, Sailboat, Search, TreePalm } from "lucide-react";
import Wordmark from "../common/Wordmark";
import film from "../../Assets/india/mountains.mp4";
import mountains from "../../Assets/india/mountains-1920.webp";
import mountainsSmall from "../../Assets/india/mountains-900.webp";
import varanasi from "../../Assets/india/varanasi-1920.webp";
import varanasiSmall from "../../Assets/india/varanasi-900.webp";
import spiti from "../../Assets/india/spiti-1920.webp";
import spitiSmall from "../../Assets/india/spiti-900.webp";
import thar from "../../Assets/india/thar-1920.webp";
import tharSmall from "../../Assets/india/thar-900.webp";
import majuli from "../../Assets/india/majuli-1920.webp";
import majuliSmall from "../../Assets/india/majuli-900.webp";
import "./Hero.scss";

const SCENES = [
  { name: "Mountains", hindi: "सफ़र", text: "Begin above the clouds", big: mountains, small: mountainsSmall, film },
  { name: "Varanasi", hindi: "काशी", text: "Wake up to the boats on the Ganga", big: varanasi, small: varanasiSmall, at: "50% 15%" },
  { name: "Spiti", hindi: "स्पीति", text: "First light over Key Monastery", big: spiti, small: spitiSmall },
  { name: "Thar", hindi: "थार", text: "Cross the dunes by camel cart", big: thar, small: tharSmall, at: "50% 0" },
  { name: "Majuli", hindi: "माजुली", text: "Evening on a river island in Assam", big: majuli, small: majuliSmall },
];

const POPULAR = [
  { label: "Himalaya", to: "/destinations?category=Mountain", icon: MountainSnow },
  { label: "Kerala", to: "/destinations?q=Kerala", icon: Sailboat },
  { label: "Rajasthan", to: "/destinations?q=Rajasthan", icon: Castle },
  { label: "Beaches", to: "/destinations?category=Beach", icon: TreePalm },
];

const SCENE_MS = 7500;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const slowLine = () => navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType || "");

// A film of India behind the name. It moves on by itself until the visitor picks a scene or pauses it.
const Hero = () => {
  const [query, setQuery] = useState("");
  const [scene, setScene] = useState(0);
  const [ready, setReady] = useState(false); // the other scenes load after the first one is on screen
  const [playing, setPlaying] = useState(() => !still());
  const video = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 3000); // just after the splash screen
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || !playing) return undefined;
    const timer = setInterval(() => !document.hidden && setScene((s) => (s + 1) % SCENES.length), SCENE_MS);
    return () => clearInterval(timer);
  }, [ready, playing]);

  // the film only runs while it is the scene being shown
  useEffect(() => {
    if (playing && scene === 0) video.current?.play()?.catch(() => {});
    else video.current?.pause();
  }, [playing, scene]);

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/destinations?q=${encodeURIComponent(q)}` : "/destinations");
  };
  const pick = (i) => {
    setReady(true);
    setPlaying(false);
    setScene(i);
  };
  const [useFilm] = useState(() => !still() && !slowLine());
  const now = SCENES[scene];

  return (
    <section className="hero">
      <div className="hero-scenes" aria-hidden="true">
        {SCENES.map((s, i) =>
          i > 0 && !ready ? null : (
            <div key={s.name} className={i === scene ? "on" : ""}>
              {s.film && useFilm ? (
                <video ref={video} src={s.film} poster={s.big} autoPlay muted loop playsInline />
              ) : (
                <img src={s.big} srcSet={`${s.small} 900w, ${s.big} 1920w`} sizes="100vw" alt="" style={{ objectPosition: s.at, transformOrigin: s.at }} />
              )}
            </div>
          ),
        )}
      </div>

      <div className="hero-main">
        <h1>
          <Wordmark />
        </h1>
        <p className="hero-tag">
          <span lang="hi">यात्रा का आनंद लें</span>
          <span>Journey with purpose</span>
        </p>
        <form className="hero-search" onSubmit={search} role="search">
          <label htmlFor="hero-q" className="sn-sr">
            Where do you want to go?
          </label>
          <MapPin size={24} aria-hidden="true" />
          <input
            id="hero-q"
            type="search"
            placeholder="Where will your adventure begin?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="sn-btn">
            <Search size={20} aria-hidden="true" /> <span>Search</span>
          </button>
        </form>
        <ul className="hero-links" aria-label="Popular searches">
          {POPULAR.map(({ label, to, icon: Icon }) => (
            <li key={label}>
              <Link to={to}>
                <Icon size={18} aria-hidden="true" /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="hero-foot">
        <p key={now.name} className="hero-place">
          <span lang="hi">{now.hindi}</span>
          {now.text}
        </p>
        <div className="hero-pick" role="group" aria-label="Change the scene">
          {SCENES.map((s, i) => (
            <button key={s.name} type="button" aria-pressed={i === scene} onClick={() => pick(i)}>
              <span className="arch">
                <img src={s.small} alt="" width="90" height="117" />
              </span>
              {s.name}
            </button>
          ))}
          <button type="button" className="hero-pause" aria-label={playing ? "Pause the scenes" : "Play the scenes"} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, MapPin, MountainSnow, Palmtree, Search, Waves } from "lucide-react";
import Wordmark from "../common/Wordmark";
import Truck from "./Truck";
import scene from "../../Assets/art/india-road.svg";
import "./Hero.scss";

const POPULAR = [
  { label: "Himalaya", to: "/destinations?category=Mountain", icon: MountainSnow },
  { label: "Kerala", to: "/destinations?q=Kerala", icon: Waves },
  { label: "Rajasthan", to: "/destinations?q=Rajasthan", icon: Building2 },
  { label: "Beaches", to: "/destinations?category=Beach", icon: Palmtree },
];

// A matchbox-label sunburst over the road from the Himalaya to the backwaters.
const Hero = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/destinations?q=${encodeURIComponent(q)}` : "/destinations");
  };

  return (
    <section className="hero">
      <div className="hero-rays" aria-hidden="true" />
      <div className="hero-toran" aria-hidden="true" />

      <div className="hero-board">
        <h1>
          <Wordmark />
          <span className="hero-hindi" lang="hi">
            यात्रा का आनंद लें
          </span>
        </h1>
        <p className="hero-line">From the snows of the Himalaya to the backwaters of Kerala, every road has a story. What will yours be?</p>
        <form className="hero-search" onSubmit={search} role="search">
          <label htmlFor="hero-q" className="sn-sr">
            Where do you want to go?
          </label>
          <MapPin size={24} aria-hidden="true" />
          <input
            id="hero-q"
            type="search"
            placeholder="Where do you want to go?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="sn-btn">
            <Search size={20} aria-hidden="true" /> <span>Search</span>
          </button>
        </form>
        <ul className="hero-tags" aria-label="Popular searches">
          {POPULAR.map(({ label, to, icon: Icon }) => (
            <li key={label}>
              <Link to={to}>
                <Icon size={18} aria-hidden="true" /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="hero-scene" aria-hidden="true">
        <img src={scene} alt="" width="2000" height="460" />
        <Truck />
        <div className="hero-road" />
      </div>
    </section>
  );
};

export default Hero;

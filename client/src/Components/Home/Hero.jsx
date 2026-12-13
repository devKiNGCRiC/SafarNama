import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import Wordmark from "../common/Wordmark";
import photo from "../../Assets/hero-hiker.webp";
import usePublicStats from "./usePublicStats";

// "24 destinations, 6 tours and 130 travellers" from the live totals; zeroes are left out.
const totals = (s) => {
  const parts = [
    [s.destinations, "destination"],
    [s.tours, "tour"],
    [s.blogs, "travel story", "travel stories"],
  ]
    .filter(([n]) => n > 0)
    .map(([n, one, many]) => `${n.toLocaleString("en-IN")} ${n === 1 ? one : many || `${one}s`}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
};

const Hero = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const stats = usePublicStats();
  const summary = stats && totals(stats);

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/destinations?q=${encodeURIComponent(q)}` : "/destinations");
  };

  return (
    <section className="hero pine">
      <img className="hero-photo" src={photo} alt="A hiker with an orange pack looking up at a snow-lined ridge" />
      <div className="hero-board">
        <h1>
          <Wordmark />
          <span className="hero-line">Find a place in India worth the climb.</span>
        </h1>
        <form className="hero-search" onSubmit={search} role="search">
          <label htmlFor="hero-q">Where do you want to go?</label>
          <div>
            <input
              id="hero-q"
              className="sn-input"
              type="search"
              placeholder="A valley, a state, a trek"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="sn-btn yellow">
              <Search size={20} aria-hidden="true" /> Search
            </button>
          </div>
        </form>
        <p className="hero-stats">{summary ? `${summary} on SafarNama so far.` : "\u00a0"}</p>
      </div>
    </section>
  );
};

export default Hero;

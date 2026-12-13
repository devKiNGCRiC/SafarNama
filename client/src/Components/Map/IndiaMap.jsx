import React, { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import india from "./india-paths.json";
import { STATE_COLOR } from "./stateColors";
import { AtlasPaints, Compass } from "./Atlas";
import { groupByState } from "../../utils/states";
import "./IndiaMap.scss";

// India drawn from Survey of India boundaries (DataMeet, CC BY 4.0), projected ahead of time into
// india-paths.json. These numbers must match the script that made the file.
const WEST = 67.6;
const EAST = 97.8;
const NORTH = 37.5;
const SCALE = india.width / (EAST - WEST);
const mercator = (lat) => (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const project = ([lng, lat]) => [(lng - WEST) * SCALE, (mercator(NORTH) - mercator(lat)) * SCALE];

// A kilometre stone, standing on the point it marks.
const STONE = "M-7 0V-11A7 7 0 0 1 7 -11V0Z";
const CAP = "M-7 -10V-11A7 7 0 0 1 7 -11V-10Z";

// The states from north to south, the order in which the map builds itself
const northOf = (s) => Number(s.d.match(/^M-?[\d.]+[ ,](-?[\d.]+)/)[1]);
const STATES = [...india.states].sort((a, b) => northOf(a) - northOf(b));
const COUNTRY = STATES.map((s) => s.d).join("");
const NAMES = STATES.map((s) => s.name);

// places: [{ _id, name, location: { coordinates: [lng, lat] } }]. With `link`, each stone opens its page,
// states can be pointed at, and the seas and the compass are drawn too.
const IndiaMap = ({ places = [], link = false, label = "Map of India" }) => {
  const shown = places.filter((p) => p.location?.coordinates?.length === 2);
  const id = useId();
  const navigate = useNavigate();
  const figure = useRef(null);
  const [seen, setSeen] = useState(false); // the states settle into place when the map is first scrolled to
  const [state, setState] = useState(null); // the state being pointed at
  const counts = Object.fromEntries(groupByState(places, NAMES).map((g) => [g.name, g.places.length]));

  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.2 });
    watcher.observe(figure.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <figure className={`india ${link ? "atlas" : ""} ${seen ? "seen" : ""}`} ref={figure}>
      <AtlasPaints />
      {link && (
        <p className="india-name" aria-hidden="true">
          {state && (
            <>
              <b>{state}</b> {counts[state] ? `${counts[state]} ${counts[state] === 1 ? "place" : "places"}` : "No places yet"}
            </>
          )}
        </p>
      )}
      <svg
        viewBox={link ? `-26 -30 ${india.width + 46} ${india.height + 66}` : `-8 -12 ${india.width + 16} ${india.height + 26}`}
        role={link ? "group" : "img"}
        aria-label={label}
      >
        <defs>
          <path id={id} d={COUNTRY} />
        </defs>
        <g className="india-halo">
          <use href={`#${id}`} strokeWidth="44" />
          <use href={`#${id}`} strokeWidth="28" />
          <use href={`#${id}`} strokeWidth="13" />
        </g>
        <use href={`#${id}`} y="9" className="india-depth" />
        {STATES.map((s, i) => (
          <path
            key={s.name}
            d={s.d}
            className={`india-state ${counts[s.name] && link ? "has-places" : ""}`}
            fill={`url(#atlas-${STATE_COLOR[s.name]})`}
            style={{ "--wait": `${i * 35}ms` }}
            // a shortcut for the mouse; the stones below are the links everyone can reach
            {...(link && {
              onMouseEnter: () => setState(s.name),
              onMouseLeave: () => setState(null),
              onClick: () => counts[s.name] && navigate(`/destinations?location=${encodeURIComponent(s.name)}`),
            })}
          />
        ))}
        {link && (
          <g className="india-seas" aria-hidden="true">
            <text x="38" y="440">
              <tspan x="38">Arabian</tspan>
              <tspan x="38" dy="30">
                Sea
              </tspan>
            </text>
            <text x="418" y="480">
              <tspan x="418">Bay of</tspan>
              <tspan x="418" dy="30">
                Bengal
              </tspan>
            </text>
            <text x="262" y="700">
              Indian Ocean
            </text>
            <g transform="translate(30 606) scale(.85)">
              <Compass />
            </g>
          </g>
        )}
        {[...shown]
          .sort((a, b) => b.location.coordinates[1] - a.location.coordinates[1]) // southern stones overlap northern ones
          .map((p) => {
            const [x, y] = project(p.location.coordinates);
            const right = x < india.width * 0.62;
            const stone = (
              <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} className="india-pin">
                <circle cy="-9" r="15" className="india-hit" />
                <path d={STONE} className="india-stone" />
                <path d={CAP} className="india-cap" />
                <text x={right ? 13 : -13} y="-5" textAnchor={right ? "start" : "end"}>
                  {p.name}
                </text>
              </g>
            );
            return link ? (
              <Link key={p._id} to={`/destinations/${p._id}`} aria-label={p.name}>
                {stone}
              </Link>
            ) : (
              <React.Fragment key={p._id}>{stone}</React.Fragment>
            );
          })}
      </svg>
      <figcaption>
        Boundaries: Survey of India, via{" "}
        <a href="https://github.com/datameet/maps" target="_blank" rel="noopener noreferrer">
          DataMeet
        </a>{" "}
        (
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY 4.0
        </a>
        )
      </figcaption>
    </figure>
  );
};

export default IndiaMap;

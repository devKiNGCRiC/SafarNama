import React from "react";
import { Link } from "react-router-dom";
import india from "./india-paths.json";
import { STATE_COLOR } from "./stateColors";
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

// places: [{ _id, name, location: { coordinates: [lng, lat] } }]. With `link`, each stone opens its page.
const IndiaMap = ({ places = [], link = false, label = "Map of India" }) => {
  const shown = places.filter((p) => p.location?.coordinates?.length === 2);
  return (
    <figure className="india">
      <svg viewBox={`0 -8 ${india.width} ${india.height + 8}`} role={link ? "group" : "img"} aria-label={label}>
        {india.states.map((s) => (
          <path key={s.name} d={s.d} className={`india-state ${STATE_COLOR[s.name]}`} />
        ))}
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

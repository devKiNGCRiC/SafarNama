import React, { useState } from "react";
import { MapPin } from "lucide-react";
import { SCENES } from "./scenes";
import "./Scene.scss";

// A place's own photo. They come from many websites in every size: one too small to fill the screen
// is shown sharp at the side, over a soft copy of itself.
const OwnPhoto = ({ src, onBroken }) => {
  const [size, setSize] = useState(null); // "wide" | "small" once loaded
  return (
    <>
      <img
        src={src}
        alt=""
        className={`scene-photo ${size ? "ready" : ""} ${size === "small" ? "soft" : ""}`}
        onLoad={(e) => setSize(e.target.naturalWidth < 1000 ? "small" : "wide")}
        onError={onBroken}
      />
      {size === "small" && <img src={src} alt="" className="scene-inset" />}
    </>
  );
};

/* The opening of a page: a photo across the screen that melts into the page below, with the title on it.
   photo   a name from scenes.js, for a section of the site
   photos  addresses of a place's own photos; more than one gives a window for each
   size    "tall" for a place, tour or story, "low" for forms and personal pages, "slim" for tools
   below   a full-width row under the words, still on the photo
   With no photo at all it is a maroon palace wall. */
const Scene = ({ photo, photos, size = "", crumbs, title, children, action, below, narrow = false }) => {
  const [chosen, setChosen] = useState(0);
  const [broken, setBroken] = useState([]);
  const scene = SCENES[photo];
  const own = (photos || []).filter((src) => src && !broken.includes(src)).slice(0, 4);
  const now = own[Math.min(chosen, own.length - 1)];

  return (
    <header className={`scene dark ${size} ${scene || now ? "" : "sn-jaali"}`}>
      {scene && (
        <img
          src={scene.wide}
          srcSet={`${scene.small} 900w, ${scene.wide} 1920w`}
          sizes="100vw"
          alt=""
          className="scene-photo ready"
          style={{ objectPosition: scene.at }}
        />
      )}
      {now && <OwnPhoto key={now} src={now} onBroken={() => setBroken((b) => [...b, now])} />}
      <div className={`sn-wrap ${narrow ? "narrow" : ""}`}>
        <div className="scene-words">
          {crumbs}
          <h1>{title}</h1>
          {children}
        </div>
        {(action || own.length > 1) && (
          <div className="scene-side">
            {own.length > 1 && (
              <div className="scene-windows" role="group" aria-label="Photos">
                {own.map((src, i) => (
                  <button key={src} type="button" aria-pressed={src === now} aria-label={`Show photo ${i + 1}`} onClick={() => setChosen(i)}>
                    <span className="arch">
                      <img src={src} alt="" onError={() => setBroken((b) => [...b, src])} />
                    </span>
                  </button>
                ))}
              </div>
            )}
            {action}
          </div>
        )}
        {below && <div className="scene-below">{below}</div>}
      </div>
      {scene?.place && (
        <p className="scene-place">
          <MapPin size={15} aria-hidden="true" /> {scene.place}
        </p>
      )}
    </header>
  );
};

export default Scene;

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { GeoJSON, MapContainer, Marker, Pane, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { LocateFixed, Minus, Plus, Search, Star } from "lucide-react";
import { http } from "../../config/api";
import Photo from "../common/Photo";
import "leaflet/dist/leaflet.css";
import "./EcoMap.scss";
// State boundaries of India as published by the Survey of India, from DataMeet (CC BY 4.0).
// There is no street-map layer on purpose: the free ones draw India's borders wrongly, and this
// one works without a key or an outside service.
import states from "./india-states.json";
import { STATE_COLOR } from "./stateColors";
import { AtlasPaints, Compass } from "./Atlas";

const CATEGORIES = ["All", "Recommended", "Mountain", "Nature", "Park", "Beach"];
const INDIA = L.latLngBounds([6.6, 68], [37.1, 97.5]);
const LIMITS = INDIA.pad(0.35);

const stateStyle = (f) => ({ fillColor: `url(#atlas-${STATE_COLOR[f.properties.name]})`, fillOpacity: 1, color: "#ffeec4", weight: 1.2 });
// rings of lamplight around the country
const HALO = [34, 14].map((weight) => ({ weight, color: "#e3b556", opacity: 0.12, fill: false, lineJoin: "round" }));

const sea = (name) => L.divIcon({ className: "map-sea", html: name, iconSize: [140, 60] });
const SEAS = [
  [[14.2, 69.6], sea("Arabian<br>Sea")],
  [[15.2, 87.6], sea("Bay of<br>Bengal")],
  [[6.3, 83.6], sea("Indian<br>Ocean")],
];

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const stone = (name, active) =>
  L.divIcon({
    className: `map-stone ${active ? "active" : ""}`,
    html: `<i></i><b>${escapeHtml(name)}</b>`,
    iconSize: [26, 34],
    iconAnchor: [13, 34],
    popupAnchor: [0, -34],
  });

// State names show on their own once there is room for them; place names a step later.
const ZoomClass = () => {
  const map = useMapEvents({ zoomend: () => apply() });
  const apply = () => {
    const el = map.getContainer();
    el.classList.toggle("show-states", map.getZoom() >= 5.5);
    el.classList.toggle("show-places", map.getZoom() >= 6);
  };
  useEffect(apply); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

const Controls = () => {
  const map = useMap();
  const box = useRef(null);
  useEffect(() => {
    if (box.current) L.DomEvent.disableClickPropagation(box.current);
  }, []);
  return (
    <div className="map-controls" ref={box}>
      <button type="button" aria-label="Zoom in" onClick={() => map.zoomIn()}>
        <Plus size={22} />
      </button>
      <button type="button" aria-label="Zoom out" onClick={() => map.zoomOut()}>
        <Minus size={22} />
      </button>
      <button type="button" aria-label="Show all of India" onClick={() => map.fitBounds(INDIA)}>
        <LocateFixed size={20} />
      </button>
    </div>
  );
};

const EcoMap = () => {
  const [places, setPlaces] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [map, setMap] = useState(null);
  const markers = useRef({});

  useEffect(() => {
    let alive = true;
    setFailed(false);
    http
      .get("/api/v1/destinations/map/filtered")
      // a place without coordinates cannot be drawn
      .then((r) => alive && setPlaces(r.data.data.filter((d) => d.location?.coordinates?.length === 2)))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (places || []).filter(
      (p) => (category === "All" || [].concat(p.category || []).includes(category)) && (!q || `${p.name} ${p.address}`.toLowerCase().includes(q)),
    );
  }, [places, category, query]);

  // a click on a state lists its places
  const eachState = (feature, layer) => {
    const { name } = feature.properties;
    layer.bindTooltip(name, { permanent: true, direction: "center", className: "map-state-name" });
    layer.on({
      click: () => setQuery(name),
      mouseover: () => layer.setStyle({ weight: 3, color: "#ffc812" }).bringToFront(),
      mouseout: () => layer.setStyle({ weight: 1.2, color: "#ffeec4" }),
    });
  };

  const open = (p) => {
    const [lng, lat] = p.location.coordinates;
    map?.setView([lat, lng], Math.max(map.getZoom(), 6.5));
    markers.current[p._id]?.openPopup();
  };

  const status = failed
    ? "The places did not load."
    : places === null
      ? "Loading places…"
      : `${shown.length} ${shown.length === 1 ? "place" : "places"}`;

  return (
    <div className="map-page">
      <AtlasPaints />
      <section className="map-side" aria-label="Find a place">
        <h1>Map of India</h1>
        <div className="sn-search">
          <Search size={20} aria-hidden="true" />
          <input
            className="sn-input"
            type="search"
            aria-label="Search places on the map"
            placeholder="Find a place or state"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="sn-chips" role="group" aria-label="Kind of place">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className="sn-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <p className="map-status" role="status">
          {status}{" "}
          {failed && (
            <button type="button" className="sn-link" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          )}
        </p>
        <ul className="map-list">
          {shown.map((p) => (
            <li key={p._id}>
              <button type="button" className={activeId === p._id ? "active" : ""} onClick={() => open(p)}>
                <Photo src={p.images?.[0]} />
                <span>
                  <strong>{p.name}</strong>
                  <span>{p.address}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <MapContainer
        ref={setMap}
        bounds={INDIA}
        className="map-canvas"
        zoomControl={false}
        zoomSnap={0.5}
        minZoom={3.5}
        maxZoom={10}
        maxBounds={LIMITS}
        maxBoundsViscosity={0.8}
        attributionControl
      >
        <Pane name="halo" style={{ zIndex: 350, pointerEvents: "none" }}>
          {HALO.map((style) => (
            <GeoJSON key={style.weight} data={states} style={style} interactive={false} />
          ))}
        </Pane>
        <GeoJSON
          data={states}
          style={stateStyle}
          attribution='Boundaries: Survey of India, via <a href="https://github.com/datameet/maps">DataMeet</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)'
          onEachFeature={eachState}
        />
        {SEAS.map(([at, icon]) => (
          <Marker key={at[0]} position={at} icon={icon} interactive={false} keyboard={false} />
        ))}
        <svg className="map-compass" viewBox="-62 -66 124 116" aria-hidden="true">
          <Compass />
        </svg>
        <ZoomClass />
        <Controls />
        {shown.map((p) => (
          <Marker
            key={p._id}
            position={[p.location.coordinates[1], p.location.coordinates[0]]}
            icon={stone(p.name, activeId === p._id)}
            alt={p.name}
            title={p.name}
            ref={(m) => {
              if (m) markers.current[p._id] = m;
              else delete markers.current[p._id];
            }}
            eventHandlers={{
              popupopen: () => setActiveId(p._id),
              popupclose: () => setActiveId((id) => (id === p._id ? null : id)),
            }}
          >
            <Popup maxWidth={260} minWidth={240} autoPanPadding={[24, 24]}>
              <Link to={`/destinations/${p._id}`} className="map-card">
                <Photo src={p.images?.[0]} />
                <span>
                  <strong>{p.name}</strong>
                  <span>{p.address}</span>
                  {p.reviewCount > 0 && (
                    <span className="map-card-rating">
                      <Star size={15} fill="currentColor" aria-hidden="true" /> <b>{p.reviewAverage.toFixed(1)}</b> ({p.reviewCount})
                    </span>
                  )}
                  <span className="sn-link">Read about it</span>
                </span>
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default EcoMap;

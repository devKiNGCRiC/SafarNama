import React from "react";

// The paints of both maps: every state is lit from the top, like enamel. Refer to them as url(#atlas-…).
const PAINTS = {
  saffron: ["#ffb84d", "#e2600c"],
  white: ["#fff8e4", "#efca86"],
  green: ["#46a866", "#0b5137"],
  red: ["#cf3350", "#760f24"],
};

export const AtlasPaints = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      {Object.entries(PAINTS).map(([name, [light, deep]]) => (
        <linearGradient key={name} id={`atlas-${name}`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
      ))}
    </defs>
  </svg>
);

const POINT = "M0 -44L7 -7L0 0Z";
const POINT_DARK = "M0 -44L-7 -7L0 0Z";

// A compass rose, drawn around 0,0 and about 120 across
export const Compass = () => (
  <g className="compass">
    <circle r="33" fill="none" stroke="currentColor" strokeWidth="1" />
    <circle r="29" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="1 4.06" />
    {[45, 135, 225, 315].map((a) => (
      <g key={a} transform={`rotate(${a}) scale(.62)`}>
        <path d={POINT} fill="#e3b556" />
        <path d={POINT_DARK} fill="#9b6a1c" />
      </g>
    ))}
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d={POINT} fill={a ? "#f0cf8e" : "#e8390f"} />
        <path d={POINT_DARK} fill="#8a1526" />
      </g>
    ))}
    <circle r="4.5" fill="#e3b556" stroke="#4a0a18" />
    <text y="-49" textAnchor="middle" fill="currentColor">
      N
    </text>
  </g>
);

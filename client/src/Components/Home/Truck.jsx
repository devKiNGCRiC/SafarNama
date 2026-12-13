import React from "react";
import Wordmark from "../common/Wordmark";

const Wheel = ({ x }) => (
  <g transform={`translate(${x} 214)`}>
    <circle r="30" fill="#17110d" />
    <g className="truck-wheel">
      <circle r="18" fill="#ffc812" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d="M0 -3C-6 -8 -4 -14 0 -17C4 -14 6 -8 0 -3Z" fill="#cf1020" transform={`rotate(${a})`} />
      ))}
      <circle r="4" fill="#fff" />
    </g>
  </g>
);

const Lotus = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} stroke="#17110d" strokeWidth="1.5">
    <path d="M-26 6C-22 -8 -12 -8 0 6C12 -8 22 -8 26 6C14 14 -14 14 -26 6Z" fill="#ff9933" />
    <path d="M-14 6C-14 -8 -6 -14 0 -20C6 -14 14 -8 14 6C6 12 -6 12 -14 6Z" fill="#fff" />
    <path d="M-5 7C-6 -2 -3 -7 0 -11C3 -7 6 -2 5 7Z" fill="#cf1020" />
  </g>
);

// A painted highway lorry, driving right, with the wordmark on its side. Decoration only.
const Truck = ({ className = "" }) => (
  <div className={`truck ${className}`} aria-hidden="true">
    <svg viewBox="0 0 470 250">
      <g stroke="#17110d" strokeWidth="3" strokeLinejoin="round">
        {/* body */}
        <path d="M12 38H322V196H12Z" fill="#1746c8" />
        <path d="M6 28H328V46H6Z" fill="#cf1020" />
        <path d="M6 180H328V200H6Z" fill="#138808" />
        {/* cab */}
        <path d="M332 200V74H398C412 74 420 82 424 96L438 142C450 146 454 152 454 164V200Z" fill="#ff9933" />
        <path d="M344 128V88H394C402 88 406 92 409 100L417 128Z" fill="#bfe3ff" />
        <path d="M378 88V196" fill="none" />
        {/* painted crown over the cab */}
        <path d="M320 74V40C336 46 340 24 352 24C362 10 376 10 386 24C398 24 404 46 426 38L420 74Z" fill="#ffc812" />
        <path d="M352 66C352 48 360 42 369 36C378 42 386 48 386 66Z" fill="#cf1020" />
        {/* bumper */}
        <path d="M336 198H462V214H336Z" fill="#fff" />
        <path d="M30 200H330V210H30Z" fill="#17110d" />
      </g>
      {/* trims */}
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d={`M${9 + i * 20} 46l10 9l10 -9Z`}
          fill={["#ffc812", "#fff", "#ff9933"][i % 3]}
          stroke="#17110d"
          strokeWidth="1.5"
        />
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <circle key={i} cx={24 + i * 24} cy="190" r="4.5" fill={i % 2 ? "#ffc812" : "#fff"} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${345 + i * 21} 214v11`} stroke={i % 2 ? "#cf1020" : "#17110d"} strokeWidth="6" strokeLinecap="round" />
      ))}
      <path d="M24 66H310V172H24Z" fill="none" stroke="#ffc812" strokeWidth="4" />
      <Lotus x={60} y={152} />
      <Lotus x={274} y={152} />
      <circle cx="440" cy="172" r="8" fill="#ffc812" stroke="#17110d" strokeWidth="2.5" />
      <path d="M346 150h24M346 162h24" stroke="#17110d" strokeWidth="3" strokeLinecap="round" />
      <path d="M392 152c8 -10 18 -6 14 4c-3 7 -10 9 -14 13c-4 -4 -11 -6 -14 -13c-4 -10 6 -14 14 -4Z" fill="#cf1020" stroke="#17110d" strokeWidth="2" />
      <text x="167" y="159" textAnchor="middle" className="truck-hindi">
        शुभ यात्रा
      </text>
      <Wheel x={76} />
      <Wheel x={142} />
      <Wheel x={396} />
    </svg>
    <Wordmark className="truck-name" />
  </div>
);

export default Truck;

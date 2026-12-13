import React, { useId } from "react";
import { START_CITIES } from "../../utils/distance";
import "./place.scss";

const StartCity = ({ city, onChange }) => {
  const id = useId();
  return (
    <div className="start-city">
      <label htmlFor={id}>Air distance from</label>
      <select id={id} className="sn-input" value={city} onChange={(e) => onChange(e.target.value)}>
        {Object.keys(START_CITIES).map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </div>
  );
};

export default StartCity;

import React from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import Photo from "../common/Photo";
import { kmFrom } from "../../utils/distance";
import "./place.scss";

// A destination with its kilometre stone: how far it is from the visitor's city.
const DestinationCard = ({ destination: d, from }) => {
  const km = from ? kmFrom(from, d) : null;
  return (
    <Link to={`/destinations/${d._id}`} className={`place-card ${km === null ? "no-stone" : ""}`}>
      <Photo src={d.images?.[0]} alt="" className="place-photo" />
      {km !== null && (
        <span className="sn-stone place-stone" aria-label={`${km} km from ${from} in a straight line`}>
          <span className="cap">{from}</span>
          <span className="body">
            <span className="num">{km.toLocaleString("en-IN")}</span>
            <span>km</span>
          </span>
        </span>
      )}
      <span className="place-text">
        <h3>{d.name}</h3>
        <span className="place-where">{d.address}</span>
        {d.reviewCount > 0 && (
          <span className="place-rating">
            <Star size={16} fill="currentColor" aria-hidden="true" />
            <b>{d.reviewAverage.toFixed(1)}</b>
            <span>
              from {d.reviewCount} {d.reviewCount === 1 ? "review" : "reviews"}
            </span>
          </span>
        )}
      </span>
    </Link>
  );
};

export default DestinationCard;

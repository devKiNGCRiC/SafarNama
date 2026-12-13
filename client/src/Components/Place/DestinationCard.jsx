import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import Photo from "../common/Photo";
import { kmFrom } from "../../utils/distance";
import "./place.scss";

// A destination as a photo tile. With `from`, a kilometre stone shows how far it is from that city.
const DestinationCard = ({ destination: d, from }) => {
  const km = from ? kmFrom(from, d) : null;
  return (
    <Link to={`/destinations/${d._id}`} className="tile">
      <Photo src={d.images?.[0]} alt="" />
      {km !== null && (
        <span className="sn-stone" aria-label={`${km} km from ${from} in a straight line`}>
          <span className="cap">{from}</span>
          <span className="body">
            <b>{km.toLocaleString("en-IN")}</b> km
          </span>
        </span>
      )}
      <span className="tile-text">
        <h3>{d.name}</h3>
        <span>
          <MapPin size={17} aria-hidden="true" /> {d.address}
        </span>
        {d.reviewCount > 0 && (
          <span>
            <Star size={17} fill="currentColor" aria-hidden="true" /> {d.reviewAverage.toFixed(1)} from {d.reviewCount}{" "}
            {d.reviewCount === 1 ? "review" : "reviews"}
          </span>
        )}
      </span>
    </Link>
  );
};

export default DestinationCard;

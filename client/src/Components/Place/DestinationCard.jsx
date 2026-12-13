import React from "react";
import { Link } from "react-router-dom";
import { Car, MapPin, Star } from "lucide-react";
import Photo from "../common/Photo";
import { driveTime, tripFrom } from "../../utils/distance";
import "./place.scss";

// A destination as a photo tile. With `from`, a kilometre stone shows how far it is from that city.
const DestinationCard = ({ destination: d, from }) => {
  const trip = from ? tripFrom(from, d) : null;
  return (
    <Link to={`/destinations/${d._id}`} className="tile">
      <Photo src={d.images?.[0]} alt="" />
      {trip && (
        <span className="sn-stone" aria-label={`${trip.km} km from ${from} ${trip.byRoad ? "by road" : "in a straight line"}`}>
          <span className="cap">{from}</span>
          <span className="body">
            <b>{trip.km.toLocaleString("en-IN")}</b> km{!trip.byRoad && " by air"}
          </span>
        </span>
      )}
      <span className="tile-text">
        <h3>{d.name}</h3>
        <span>
          <MapPin size={17} aria-hidden="true" /> {d.address}
        </span>
        {trip?.byRoad && trip.minutes > 10 && (
          <span>
            <Car size={17} aria-hidden="true" /> About {driveTime(trip.minutes)} by road
          </span>
        )}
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

import React from "react";
import { Link, useLocation } from "react-router-dom";

const ThankYou = () => {
  const { state } = useLocation();
  return (
    <div className="sn-wrap sn-page">
      <div className="sn-state">
        <h1>{state?.tourName ? `${state.tourName} is booked` : "Your tour is booked"}</h1>
        <p>You will find the date and details under your bookings.</p>
        <Link to="/bookings" className="sn-btn">
          See my bookings
        </Link>
        <Link to="/home" className="sn-link">
          Go to the home page
        </Link>
      </div>
    </div>
  );
};

export default ThankYou;

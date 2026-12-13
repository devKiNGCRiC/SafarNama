import React from "react";
import { Link } from "react-router-dom";
import "./NotFound.scss";

// Shown for any address that does not exist (and for profiles/posts that were not found).
const NotFound = () => (
  <div className="sn-wrap sn-page notfound">
    <div className="sn-stone notfound-stone" aria-hidden="true">
      <span className="cap">Nowhere</span>
      <span className="body">
        <span className="num">404</span>
        km
      </span>
    </div>
    <div className="sn-state">
      <h1>This road does not go anywhere</h1>
      <p>The page was moved or removed, or the address has a typo.</p>
      <Link to="/destinations" className="sn-btn">
        See destinations
      </Link>
      <Link to="/home" className="sn-link">
        Go to the home page
      </Link>
    </div>
  </div>
);

export default NotFound;

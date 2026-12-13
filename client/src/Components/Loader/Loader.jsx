import React from "react";
import "./Loader.scss";

const Loader = () => (
  <div className="loader" role="status">
    <span className="loader-stone" />
    <span className="sn-sr">Loading</span>
  </div>
);

export default Loader;

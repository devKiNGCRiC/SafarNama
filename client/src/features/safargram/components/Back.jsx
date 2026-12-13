import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Back = () => (
  <nav className="sn-crumbs sg-back" aria-label="Breadcrumb">
    <Link to="/safargram">
      <ArrowLeft size={18} aria-hidden="true" /> SafarGram
    </Link>
  </nav>
);

export default Back;

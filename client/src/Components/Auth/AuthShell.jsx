import React from "react";
import Wordmark from "../common/Wordmark";
import logo from "../../Assets/logo.svg";
import photo from "../../Assets/auth-forest.webp";
import "./AuthShell.scss";

// Photo on one side, a short form on the other. Used by every page where people sign in,
// sign up, reset a password or leave the newsletter.
const AuthShell = ({ title, intro, children }) => (
  <div className="auth-shell">
    <div className="auth-photo">
      <img src={photo} alt="" />
      <div className="auth-brand">
        <img src={logo} alt="" width="120" height="120" />
        <Wordmark />
        <p>Journeys across India</p>
      </div>
    </div>
    <div className="auth-form">
      <h1>{title}</h1>
      {intro && <p className="auth-intro">{intro}</p>}
      {children}
    </div>
  </div>
);

export default AuthShell;

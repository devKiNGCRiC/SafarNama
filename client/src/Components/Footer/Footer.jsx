import React from "react";
import { Link } from "react-router-dom";
import logo from "../../Assets/logo.svg";
import Wordmark from "../common/Wordmark";
import { ECO_GUIDES_ENABLED, EVENTS_ENABLED, FORUM_ENABLED, GALLERY_ENABLED } from "../../config/features";
import { SOCIALS } from "../../config/socials";
import "./Footer.scss";

const COLUMNS = [
  {
    title: "Travel",
    links: [
      ["/destinations", "Destinations"],
      ["/map", "Map of India"],
      ["/tours", "Tours"],
      ["/itinerary", "Plan a trip"],
    ],
  },
  {
    title: "Community",
    links: [
      ["/blogs", "Travel stories"],
      FORUM_ENABLED && ["/forum", "Forum"],
      EVENTS_ENABLED && ["/events", "Events"],
      GALLERY_ENABLED && ["/gallery", "Gallery"],
      ECO_GUIDES_ENABLED && ["/eco-guides", "Eco-guides"],
    ].filter(Boolean),
  },
  {
    title: "SafarNama",
    links: [
      ["/aboutus", "About us"],
      ["/FAQ", "Questions"],
      ["/contact-Us", "Contact us"],
      ["/feedback", "Give feedback"],
    ],
  },
];

const Footer = () => (
  <footer className="foot dark sn-jaali">
    <div className="sn-trim foot-trim" />
    <div className="sn-wrap foot-grid">
      <div className="foot-brand">
        <div className="foot-logo">
          <img src={logo} alt="" width="64" height="64" />
          <Wordmark />
        </div>
        <p>Places, people and plans for travelling India with care.</p>
        <p>
          <a href="mailto:safarnama252935@gmail.com">safarnama252935@gmail.com</a>
          <a href="tel:+918732093825">+91 87320 93825</a>
        </p>
      </div>
      {COLUMNS.map((col) => (
        <nav key={col.title} aria-label={col.title}>
          <h2>{col.title}</h2>
          <ul>
            {col.links.map(([to, label]) => (
              <li key={to}>
                <Link to={to}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    <div className="sn-wrap foot-end">
      <p>
        © {new Date().getFullYear()} SafarNama, part of RKC Bharat. <Link to="/aboutus#photo-credits">Photo credits</Link>
      </p>
      <ul>
        {SOCIALS.map(({ name, icon: Icon, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}>
              <Icon size={20} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  </footer>
);

export default Footer;

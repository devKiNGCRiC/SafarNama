import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, CalendarDays, Camera, ChevronRight, Map, MapPin, MessagesSquare, Route } from "lucide-react";
import { ECO_GUIDES_ENABLED, EVENTS_ENABLED, FORUM_ENABLED } from "../../config/features";
import photo from "../../Assets/about-ridge.webp";
import { PHOTO_CREDITS } from "../../config/photoCredits";
import "./AboutUs.scss";

const PARTS = [
  { to: "/destinations", icon: MapPin, name: "Destinations", text: "Places across India, the quieter ones included: local food and culture, permits, when to go." },
  { to: "/map", icon: Map, name: "Map", text: "The same places on a map of the whole country." },
  { to: "/itinerary", icon: Route, name: "Trip planner", text: "Say how many days you have and what you like. Get a day-by-day route you can change and save." },
  { to: "/safargram", icon: Camera, name: "SafarGram", text: "Photos and stories from travellers you follow." },
  { to: "/forum", icon: MessagesSquare, name: "Forum", text: "Ask about roads, stays and weather. Answer what you know.", on: FORUM_ENABLED },
  { to: "/eco-guides", icon: BookOpen, name: "Eco-guides", text: "Practical ways to leave a place as you found it.", on: ECO_GUIDES_ENABLED },
  { to: "/events", icon: CalendarDays, name: "Events", text: "Clean-up drives and local events you can join.", on: EVENTS_ENABLED },
].filter((p) => p.on !== false);

const AboutUs = () => {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <header className="about-top dark">
        <img src={photo} alt="Forested ridges fading into mist" />
        <div className="sn-wrap">
          <h1>Travel India so that it stays worth travelling.</h1>
        </div>
      </header>
      <div className="sn-section">
        <div className="sn-wrap about-body">
          <div className="about-words">
            <h2>Why SafarNama</h2>
            <p>
              A safarnama is a travelogue: the record of a journey. This one is kept by everyone who uses it. People add the
              places they found, the routes that worked and the mistakes worth avoiding.
            </p>
            <p>
              We care about how you travel as much as where. That means staying with local hosts, eating what grows nearby,
              carrying your plastic back and giving crowded places a rest by going somewhere else.
            </p>
            <p>
              Questions or corrections? <Link to="/contact-Us" className="sn-link">Write to us</Link>.
            </p>
          </div>
          <div>
            <h2>What is here</h2>
            <ul className="about-parts">
              {PARTS.map(({ to, icon: Icon, name, text }) => (
                <li key={to}>
                  <Link to={to}>
                    <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
                    <span>
                      <b>{name}</b>
                      {text}
                    </span>
                    <ChevronRight size={20} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="sn-wrap about-credits" id="photo-credits">
          <h2>Photo credits</h2>
          <p>These photos are from Wikimedia Commons, resized for this site. Thank you to the people who took them.</p>
          <ul>
            {PHOTO_CREDITS.map((c) => (
              <li key={c.page}>
                <a href={c.page} target="_blank" rel="noopener noreferrer" className="sn-link">
                  {c.title}
                </a>{" "}
                by {c.by} (
                <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer">
                  {c.licence}
                </a>
                )
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default AboutUs;

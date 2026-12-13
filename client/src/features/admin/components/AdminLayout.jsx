import React, { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { BookOpen, CalendarDays, Flag, LayoutDashboard, Mail, MapPin, Route, Users } from "lucide-react";
import { ECO_GUIDES_ENABLED, EVENTS_ENABLED } from "../../../config/features";
import Scene from "../../../Components/Scene/Scene";
import "../admin.scss";

const SECTIONS = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/reports", "Reports", Flag],
  ["/admin/messages", "Messages", Mail],
  ["/admin/users", "Users", Users],
  ["/admin/destinations", "Destinations", MapPin],
  EVENTS_ENABLED && ["/admin/events", "Events", CalendarDays],
  ECO_GUIDES_ENABLED && ["/admin/eco-guides", "Guides", BookOpen],
  ["/admin/itineraries", "Itineraries", Route],
].filter(Boolean);

// The frame of every admin screen: its title on a palace wall, the sections beside it, then the screen itself.
// `action` is the main button of the screen, for example "Add a destination".
const AdminLayout = ({ title, action, children }) => {
  const nav = useRef(null);

  // on a phone the sections scroll sideways: bring the current one into view
  useEffect(() => {
    const here = nav.current?.querySelector(".active");
    if (here) nav.current.scrollLeft = here.offsetLeft - nav.current.offsetLeft - 60;
  }, []);

  return (
    <>
      <Scene size="slim" title={title} action={action} crumbs={<p className="sn-crumbs">Admin</p>} />
      <div className="ad-page">
        <nav className="ad-nav" ref={nav} aria-label="Admin sections">
          {SECTIONS.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/admin"}>
              <Icon size={20} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="ad-main">{children}</div>
      </div>
    </>
  );
};

export default AdminLayout;

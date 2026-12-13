import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  BookOpen,
  Calendar,
  Camera,
  ChevronDown,
  Compass,
  Home,
  Image,
  Leaf,
  LogOut,
  Map,
  Menu,
  MessageCircle,
  MessagesSquare,
  Mountain,
  PenLine,
  Route,
  Settings,
  Shield,
  User,
  X,
} from "lucide-react";
import { ECO_GUIDES_ENABLED, EVENTS_ENABLED, FORUM_ENABLED, GALLERY_ENABLED } from "../../config/features";
import { logoutUser } from "../../actions/authAction";
import UnreadBadge from "../../features/chat/components/UnreadBadge";
import NotificationBell from "../../features/notifications/components/NotificationBell";
import Wordmark from "../common/Wordmark";
import logo from "../../Assets/logo.svg";
import "./Navbar.scss";

// Pages marked `login` send signed-out visitors to the sign-in page (ProtectedRoute) and back again.
const PLACES = [
  { to: "/destinations", label: "Destinations", icon: Compass },
  { to: "/map", label: "Map", icon: Map },
  { to: "/tours", label: "Tours", icon: Mountain },
  { to: "/itinerary", label: "Plan a trip", icon: Route },
];
const COMMUNITY = [
  { to: "/safargram", label: "SafarGram", icon: Camera, login: true },
  { to: "/blogs", label: "Travel stories", icon: BookOpen, login: true },
  FORUM_ENABLED && { to: "/forum", label: "Forum", icon: MessagesSquare },
  EVENTS_ENABLED && { to: "/events", label: "Events", icon: Calendar },
  GALLERY_ENABLED && { to: "/gallery", label: "Gallery", icon: Image },
  ECO_GUIDES_ENABLED && { to: "/eco-guides", label: "Eco-guides", icon: Leaf },
].filter(Boolean);

// A button that opens a small menu; closes on a click elsewhere, Escape, or a page change.
const Dropdown = ({ label, className = "", align = "left", children, ...button }) => {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`nav-drop ${className}`} ref={root}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} {...button}>
        {label}
      </button>
      {open && (
        <div className={`nav-menu ${align}`} onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
};

const Avatar = ({ user }) =>
  user?.avatar ? (
    <img className="nav-avatar" src={user.avatar} alt="" />
  ) : (
    <span className="nav-avatar letter">{(user?.username || "U").charAt(0).toUpperCase()}</span>
  );

const MenuLink = ({ to, label, icon: Icon, children }) => (
  <NavLink to={to} className="nav-item">
    <Icon size={20} aria-hidden="true" />
    {label}
    {children}
  </NavLink>
);

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeRef = useRef(null);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setDrawerOpen(false), [pathname]);

  // the drawer: page behind it stays still, Escape closes it, focus starts inside
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    document.body.classList.add("menu-open");
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.classList.remove("menu-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const logout = () => {
    dispatch(logoutUser());
    toast.success("You are logged out");
    navigate("/");
    setDrawerOpen(false);
  };

  const accountLinks = isAuthenticated && (
    <>
      <MenuLink to="/profile" label="Profile" icon={User} />
      <MenuLink to="/myblog" label="My stories" icon={PenLine} />
      <MenuLink to="/settings" label="Settings" icon={Settings} />
      {user?.role === "admin" && <MenuLink to="/admin" label="Admin" icon={Shield} />}
      <button type="button" className="nav-item" onClick={logout}>
        <LogOut size={20} aria-hidden="true" />
        Log out
      </button>
    </>
  );

  return (
    <header className="nav">
      <div className="sn-wrap nav-bar">
        <Link to="/home" className="nav-logo" aria-label="SafarNama home">
          <img src={logo} alt="" width="36" height="36" />
          <Wordmark />
        </Link>

        <nav className="nav-links" aria-label="Main">
          {PLACES.map((l) => (
            <NavLink key={l.to} to={l.to}>
              {l.label}
            </NavLink>
          ))}
          <Dropdown
            label={
              <>
                Community <ChevronDown size={18} aria-hidden="true" />
              </>
            }
          >
            {COMMUNITY.map((l) => (
              <MenuLink key={l.to} {...l} />
            ))}
          </Dropdown>
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/chat" className="nav-icon nav-chat" aria-label="Messages">
                <MessageCircle size={22} />
                <UnreadBadge />
              </Link>
              <NotificationBell />
              <Dropdown className="nav-account" align="right" aria-label="Your account" label={<Avatar user={user} />}>
                <div className="nav-who">
                  <strong>{user?.username}</strong>
                  <span>{user?.email}</span>
                </div>
                {accountLinks}
              </Dropdown>
            </>
          ) : (
            <Link to="/auth" className="sn-btn yellow small nav-login">
              Log in
            </Link>
          )}
          <button
            type="button"
            className="nav-icon nav-burger"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={26} />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div className="nav-drawer-wrap">
          <div className="nav-scrim" onClick={() => setDrawerOpen(false)} />
          <div className="nav-drawer" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="nav-drawer-top">
              {isAuthenticated ? (
                <Link to="/profile" className="nav-drawer-user">
                  <Avatar user={user} />
                  <strong>{user?.username}</strong>
                </Link>
              ) : (
                <Link to="/auth" className="sn-btn small">
                  Log in or sign up
                </Link>
              )}
              <button
                type="button"
                className="sn-iconbtn"
                aria-label="Close menu"
                ref={closeRef}
                onClick={() => setDrawerOpen(false)}
              >
                <X size={26} />
              </button>
            </div>
            <nav aria-label="Menu" onClick={(e) => e.target.closest("a") && setDrawerOpen(false)}>
              <MenuLink to="/home" label="Home" icon={Home} />
              {PLACES.map((l) => (
                <MenuLink key={l.to} {...l} />
              ))}
              <h2>Community</h2>
              {COMMUNITY.map((l) => (
                <MenuLink key={l.to} {...l} />
              ))}
              {isAuthenticated && (
                <>
                  <MenuLink to="/chat" label="Messages" icon={MessageCircle}>
                    <UnreadBadge />
                  </MenuLink>
                  <h2>Your account</h2>
                  {accountLinks}
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

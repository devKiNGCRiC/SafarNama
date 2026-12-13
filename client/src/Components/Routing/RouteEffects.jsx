import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// [path prefix, page title] - the longest matching prefix wins.
const TITLES = [
  ["/home", "Home"],
  ["/destinations", "Destinations"],
  ["/tours", "Tours"],
  ["/map", "Map"],
  ["/itinerary", "Plan a trip"],
  ["/blogs", "Travel stories"],
  ["/blog/", "Travel story"],
  ["/blog-details", "Edit story"],
  ["/create-blog", "Write a story"],
  ["/myblog", "My stories"],
  ["/safargram/explore", "Explore · SafarGram"],
  ["/safargram/saved", "Bucket list · SafarGram"],
  ["/safargram", "SafarGram"],
  ["/chat", "Messages"],
  ["/notifications", "Notifications"],
  ["/settings", "Settings"],
  ["/forum", "Forum"],
  ["/gallery", "Gallery"],
  ["/events", "Events"],
  ["/eco-guides", "Eco-guides"],
  ["/admin", "Admin"],
  ["/admin/users", "Admin · Users"],
  ["/admin/reports", "Admin · Reports"],
  ["/admin/messages", "Admin · Messages"],
  ["/admin/destinations", "Admin · Destinations"],
  ["/admin/eco-guides", "Manage guides"],
  ["/admin/events", "Manage events"],
  ["/admin/itineraries", "Admin · Ready-made trips"],
  ["/profile", "Profile"],
  ["/auth", "Log in"],
  ["/forgot-password", "Forgot password"],
  ["/reset-password", "Reset password"],
  ["/aboutus", "About us"],
  ["/contact-Us", "Contact us"],
  ["/FAQ", "Questions"],
  ["/unsubscribe", "Unsubscribe"],
  ["/feedback", "Feedback"],
].sort((a, b) => b[0].length - a[0].length);

const titleFor = (pathname) => {
  const hit = TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix));
  return hit ? `${hit[1]} · SafarNama` : "SafarNama";
};

// Runs on every navigation: start each page at the top and give it a proper browser-tab title.
const RouteEffects = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);

  return null;
};

export default RouteEffects;

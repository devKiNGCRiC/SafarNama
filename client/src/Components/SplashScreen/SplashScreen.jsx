import React, { useEffect } from "react";
import Wordmark from "../common/Wordmark";
import "./SplashScreen.scss";

const SEEN = "sn-splash-seen";

// Shown once per browser session, and never to people who ask for less motion.
export const shouldShowSplash = () => {
  try {
    if (sessionStorage.getItem(SEEN)) return false;
    sessionStorage.setItem(SEEN, "1");
  } catch {
    return false; // storage blocked: skip it rather than show it on every page load
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

// Sits on top of the page while it loads underneath, so it never makes anyone wait.
const SplashScreen = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(onFinish, 1100);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="splash" aria-hidden="true">
      <Wordmark />
    </div>
  );
};

export default SplashScreen;

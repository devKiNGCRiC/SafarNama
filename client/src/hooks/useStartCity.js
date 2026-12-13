import { useState } from "react";
import { START_CITIES } from "../utils/distance";

const KEY = "sn-start-city";

// The city distances are measured from; remembered in this browser.
export default function useStartCity() {
  const [city, setCity] = useState(() => {
    const saved = localStorage.getItem(KEY);
    return START_CITIES[saved] ? saved : "Delhi";
  });
  const change = (next) => {
    setCity(next);
    localStorage.setItem(KEY, next);
  };
  return [city, change];
}

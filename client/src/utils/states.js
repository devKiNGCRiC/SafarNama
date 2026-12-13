// The Indian state or territory named in an address, or null. "Ziro, Arunachal Pradesh, India" -> "Arunachal Pradesh"
const SAME = { orissa: "Odisha", uttaranchal: "Uttarakhand", pondicherry: "Puducherry", "new delhi": "Delhi", kashmir: "Jammu and Kashmir", leh: "Ladakh" };
const plain = (text) => ` ${(text || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z]+/g, " ").trim()} `;

export function stateOf(address, states) {
  const text = plain(address);
  const named = states.find((s) => text.includes(plain(s)));
  if (named) return named;
  const alias = Object.keys(SAME).find((s) => text.includes(plain(s)));
  return alias && states.includes(SAME[alias]) ? SAME[alias] : null;
}

// [{ name, places: [...] }], the state with most places first
export function groupByState(places, states) {
  const groups = new Map();
  for (const p of places) {
    const name = stateOf(p.address, states);
    if (name) groups.set(name, [...(groups.get(name) || []), p]);
  }
  return [...groups].map(([name, list]) => ({ name, places: list })).sort((a, b) => b.places.length - a.places.length || a.name.localeCompare(b.name));
}

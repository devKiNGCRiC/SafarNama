// MongoDB wants [longitude, latitude], the opposite of how people write them. Swapped, the Taj Mahal
// lands in the Arctic, so a place is only accepted if it lies in India.
const LNG = [68, 97.5];
const LAT = [6, 37.5];
const within = (n, [min, max]) => Number.isFinite(n) && n >= min && n <= max;

export const isInIndia = ([lng, lat] = []) => within(lng, LNG) && within(lat, LAT);

/** What is wrong with a place's location, in words for the person filling in the form; null if nothing is. */
export const locationProblem = (location) => {
  const point = location?.coordinates;
  if (point === undefined || point === null) return null;
  if (!Array.isArray(point) || point.length !== 2) return "Give both latitude and longitude";
  if (isInIndia(point)) return null;
  return isInIndia([point[1], point[0]])
    ? "Latitude and longitude are swapped. In India latitude is between 6 and 37, longitude between 68 and 97"
    : "These coordinates are outside India. Check latitude (6 to 37) and longitude (68 to 97)";
};

// Straight-line distance between two [longitude, latitude] points, in whole kilometres.
export function kmBetween([lng1, lat1], [lng2, lat2]) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

// Where people usually set out from: [longitude, latitude]
export const START_CITIES = {
  Delhi: [77.209, 28.6139],
  Ahmedabad: [72.5714, 23.0225],
  Bengaluru: [77.5946, 12.9716],
  Chandigarh: [76.7794, 30.7333],
  Chennai: [80.2707, 13.0827],
  Guwahati: [91.7362, 26.1445],
  Hyderabad: [78.4867, 17.385],
  Jaipur: [75.7873, 26.9124],
  Kochi: [76.2673, 9.9312],
  Kolkata: [88.3639, 22.5726],
  Lucknow: [80.9462, 26.8467],
  Mumbai: [72.8777, 19.076],
  Patna: [85.1376, 25.5941],
  Srinagar: [74.7973, 34.0837],
};

// Distance from a start city to a destination, or null when the place has no usable coordinates.
export function kmFrom(city, destination) {
  const coords = destination?.location?.coordinates;
  if (!START_CITIES[city] || coords?.length !== 2) return null;
  return kmBetween(START_CITIES[city], coords);
}

// The trip from a start city to a place: by road when the server has looked it up, otherwise the air distance.
// { km, minutes, byRoad, gapKm } - minutes is null without a road, gapKm is how far from the place the road ends.
export function tripFrom(city, destination) {
  const road = START_CITIES[city] && destination?.road?.from?.[city];
  if (road?.km >= 0) return { km: road.km, minutes: road.minutes, byRoad: true, gapKm: destination.road.gapKm || 0 };
  const km = kmFrom(city, destination);
  return km === null ? null : { km, minutes: null, byRoad: false, gapKm: 0 };
}

// "50 min", "3½ h", "21 h": as exact as an estimate can honestly be.
export function driveTime(minutes) {
  if (minutes < 55) return `${Math.max(5, Math.round(minutes / 5) * 5)} min`;
  const halves = Math.round(minutes / 30);
  if (halves >= 20 || halves % 2 === 0) return `${Math.round(minutes / 60)} h`;
  return `${Math.floor(halves / 2)}½ h`;
}

// Days on the road at nine hours of driving a day; null when it fits in one.
export const driveDays = (minutes) => (minutes > 10 * 60 ? Math.ceil(minutes / (9 * 60)) : null);

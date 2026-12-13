// Display helpers for events. Pure functions (unit-tested in Node).

export const TYPE_LABELS = {
  FESTIVAL: "Festival",
  ACTIVITY: "Activity",
  WORKSHOP: "Workshop",
  CLEANUP: "Clean-up drive",
  OTHER: "Other",
};
export const typeLabel = (type) => (TYPE_LABELS[type] && type !== "OTHER" ? TYPE_LABELS[type] : "Event");

// What the register button should do for this event.
//   ended -> registered -> full -> open   (the first that applies wins)
export function eventState(event) {
  if (event.isPast) return "ended";
  if (event.registeredByMe) return "registered";
  if (event.isFull) return "full";
  return "open";
}

export function spotsText(event) {
  if (event.capacity === null || event.capacity === undefined) return "Open registration";
  if (event.isFull) return "Full";
  if (event.spotsLeft === 1) return "1 spot left";
  return `${event.spotsLeft} spots left`;
}

const fmt = (date, options, timeZone) =>
  new Intl.DateTimeFormat("en-GB", { ...options, ...(timeZone ? { timeZone } : {}) }).format(new Date(date));

// "Sat, 12 Oct 2026, 10:00 to 13:00"  or  "12 Oct 2026, 10:00 to 14 Oct 2026, 16:00"
export function formatDateRange(start, end, timeZone) {
  const dayOnly = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
  const timeOnly = { hour: "2-digit", minute: "2-digit", hour12: false };
  const full = { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false };

  const sameDay = fmt(start, dayOnly, timeZone) === fmt(end, dayOnly, timeZone);
  if (sameDay) {
    return `${fmt(start, dayOnly, timeZone)}, ${fmt(start, timeOnly, timeZone)} to ${fmt(end, timeOnly, timeZone)}`;
  }
  return `${fmt(start, full, timeZone)} to ${fmt(end, full, timeZone)}`;
}

// { day: "12", month: "OCT", weekday: "Mon" } for the little calendar leaf
export function dateBadge(date, timeZone) {
  return {
    day: fmt(date, { day: "numeric" }, timeZone),
    month: fmt(date, { month: "short" }, timeZone).toUpperCase(),
    weekday: fmt(date, { weekday: "short" }, timeZone),
  };
}

// [{ month: "January 2027", events: [...] }], in the order the events came
export function groupByMonth(events, timeZone) {
  const groups = [];
  for (const event of events) {
    const month = fmt(event.startDate, { month: "long", year: "numeric" }, timeZone);
    if (groups.at(-1)?.month !== month) groups.push({ month, events: [] });
    groups.at(-1).events.push(event);
  }
  return groups;
}

// "On now", "Today", "Tomorrow", "In 12 days"; nothing when it is over or more than 60 days away
export function startsIn(event, now = new Date()) {
  const start = new Date(event.startDate);
  if (new Date(event.endDate) < now) return "";
  if (start <= now) return "On now";
  const midnight = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((midnight(start) - midnight(now)) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return days <= 60 ? `In ${days} days` : "";
}

export const mapUrl = (venue) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;

// A calendar file (.ics) that Google Calendar, Apple Calendar and Outlook can open.
export function toIcs(event, url, now = new Date()) {
  const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const safe = (s = "") => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  // long lines continue on the next one after a space
  const fold = (line) => line.match(/.{1,60}/gu).join("\r\n ");
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SafarNama//Events//EN",
      "BEGIN:VEVENT",
      `UID:${event._id}@safarnama`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(event.startDate)}`,
      `DTEND:${stamp(event.endDate)}`,
      `SUMMARY:${safe(event.title)}`,
      ...(event.venue ? [`LOCATION:${safe(event.venue)}`] : []),
      `DESCRIPTION:${safe(event.description)}`,
      `URL:${url}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}

// The attendee list as a spreadsheet file. A cell starting with = + - @ would run as a formula, so it gets a quote first.
export function attendeesCsv(people) {
  const cell = (value) => `"${String(value ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const rows = people.map((p) => [p.name, p.username, p.email, new Date(p.registeredAt).toISOString().slice(0, 10)]);
  return [["Name", "Username", "Email", "Registered"], ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

// Saves text the browser already has as a file.
export function saveFile(name, type, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const pad = (n) => String(n).padStart(2, "0");

// <input type="datetime-local"> works in local time without a zone
export function toInputValue(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromInputValue(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

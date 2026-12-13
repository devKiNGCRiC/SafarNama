import { test } from "node:test";
import assert from "node:assert/strict";
import { attendeesCsv, dateBadge, eventState, formatDateRange, fromInputValue, groupByMonth, spotsText, startsIn, toIcs, toInputValue } from "./eventFormat.js";

test("eventState picks ended, registered, full, then open", () => {
  assert.equal(eventState({ isPast: true, registeredByMe: true, isFull: true }), "ended");
  assert.equal(eventState({ isPast: false, registeredByMe: true, isFull: true }), "registered");
  assert.equal(eventState({ isPast: false, registeredByMe: false, isFull: true }), "full");
  assert.equal(eventState({ isPast: false, registeredByMe: false, isFull: false }), "open");
});

test("spotsText handles unlimited, full, one and many spots (never 'NaN')", () => {
  assert.equal(spotsText({ capacity: null }), "Open registration");
  assert.equal(spotsText({}), "Open registration");
  assert.equal(spotsText({ capacity: 10, isFull: true, spotsLeft: 0 }), "Full");
  assert.equal(spotsText({ capacity: 10, isFull: false, spotsLeft: 1 }), "1 spot left");
  assert.equal(spotsText({ capacity: 10, isFull: false, spotsLeft: 7 }), "7 spots left");
});

test("formatDateRange: same day shows one date with a time span", () => {
  const out = formatDateRange("2026-10-12T04:30:00Z", "2026-10-12T07:30:00Z", "UTC");
  assert.match(out, /12 Oct 2026/);
  assert.match(out, /04:30 to 07:30/);
  assert.equal(/2026.*2026/.test(out), false);
});

test("formatDateRange: multi-day shows both ends", () => {
  const out = formatDateRange("2026-10-12T04:30:00Z", "2026-10-14T16:00:00Z", "UTC");
  assert.match(out, /12 Oct 2026, 04:30 to 14 Oct 2026, 16:00/);
});

test("dateBadge gives day, upper-case month and weekday", () => {
  assert.deepEqual(dateBadge("2026-10-05T10:00:00Z", "UTC"), { day: "5", month: "OCT", weekday: "Mon" });
});

test("datetime-local values round-trip and bad input is empty", () => {
  const iso = "2026-10-12T04:30:00.000Z";
  assert.equal(fromInputValue(toInputValue(iso)), iso);
  assert.equal(toInputValue("nope"), "");
  assert.equal(fromInputValue(""), "");
});

test("groupByMonth keeps the order and starts a new group for each month", () => {
  const e = (startDate) => ({ startDate });
  const out = groupByMonth([e("2026-12-20T10:00Z"), e("2026-12-28T10:00Z"), e("2027-01-03T10:00Z")], "UTC");
  assert.deepEqual(out.map((g) => [g.month, g.events.length]), [["December 2026", 2], ["January 2027", 1]]);
  assert.deepEqual(groupByMonth([]), []);
});

test("startsIn counts calendar days, not hours", () => {
  const now = new Date(2026, 11, 14, 23, 0);
  const at = (d, h) => ({ startDate: new Date(2026, 11, d, h), endDate: new Date(2026, 11, d, h + 2) });
  assert.equal(startsIn({ startDate: new Date(2026, 11, 14, 20), endDate: new Date(2026, 11, 15, 2) }, now), "On now");
  assert.equal(startsIn({ startDate: new Date(2026, 11, 14, 23, 30), endDate: new Date(2026, 11, 15, 2) }, now), "Today");
  assert.equal(startsIn(at(15, 1), now), "Tomorrow"); // two hours away, but tomorrow
  assert.equal(startsIn(at(26, 9), now), "In 12 days");
  assert.equal(startsIn(at(1, 9), now), "");
  assert.equal(startsIn({ startDate: new Date(2027, 5, 1), endDate: new Date(2027, 5, 2) }, now), "");
});

test("toIcs writes a calendar file with escaped text and short lines", () => {
  const event = {
    _id: "e1",
    title: "Clean-up, lake; day 1",
    venue: "Umiam Lake, Shillong",
    description: "Bring gloves.\nA long line follows: " + "x".repeat(200),
    startDate: "2026-12-20T03:30:00.000Z",
    endDate: "2026-12-20T06:30:00.000Z",
  };
  const out = toIcs(event, "https://example.com/events/e1", new Date("2026-12-14T00:00:00Z"));
  assert.match(out, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(out, /\r\nDTSTART:20261220T033000Z\r\nDTEND:20261220T063000Z\r\n/);
  assert.match(out, /\r\nSUMMARY:Clean-up\\, lake\\; day 1\r\n/);
  assert.match(out, /Bring gloves\.\\nA long/);
  assert.ok(out.split("\r\n").every((line) => line.length <= 75));
  assert.ok(out.endsWith("END:VCALENDAR\r\n"));
});

test("attendeesCsv quotes text and never lets a name run as a formula", () => {
  const out = attendeesCsv([{ name: '=HYPERLINK("x")', username: "asha", email: "a@b.co", registeredAt: "2026-12-01T10:00:00Z" }]);
  assert.equal(out, '"Name","Username","Email","Registered"\r\n"\'=HYPERLINK(""x"")","asha","a@b.co","2026-12-01"');
});

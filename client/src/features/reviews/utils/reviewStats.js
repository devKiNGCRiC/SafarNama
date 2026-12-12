export const MAX_REVIEW_LENGTH = 2000;

// Average (one decimal, as text) and count, worked out from the reviews on screen so they
// stay right after someone adds, edits or deletes one.
export function reviewStats(reviews = []) {
  const count = reviews.length;
  if (!count) return { count: 0, average: null, label: "No reviews yet" };
  const average = (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count).toFixed(1);
  return { count, average, label: `${count} ${count === 1 ? "review" : "reviews"}` };
}

// The signed-in person's own review, if any. Old reviews have no `user`, so they never match.
export const findMine = (reviews, myId) =>
  (myId && reviews.find((r) => r.user && String(r.user) === String(myId))) || null;

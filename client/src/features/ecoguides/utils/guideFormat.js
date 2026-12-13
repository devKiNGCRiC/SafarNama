export const CATEGORY_LABELS = {
  SUSTAINABLE_TIPS: "Sustainable tips",
  BEST_PRACTICES: "Best practices",
  LOCAL_GUIDE: "Local guides",
};

export const CATEGORY_HINTS = {
  SUSTAINABLE_TIPS: "Pack light, waste less",
  BEST_PRACTICES: "Be a guest people want back",
  LOCAL_GUIDE: "Know before you go",
};

export const categoryLabel = (category) => CATEGORY_LABELS[category] || "Guide";

export const readTimeText = (minutes) => `${Math.max(1, Number(minutes) || 1)} min read`;

// Article text -> blocks to draw: "## " starts a heading, "- " a list item, a blank line a new paragraph.
// Everything else is plain text; it is never treated as HTML.
//   [{ type: "h", text, id }, { type: "p", text }, { type: "ul", items }]
export function parseArticle(content) {
  const blocks = [];
  let open = null; // the paragraph or list that the next line may continue
  for (const raw of (typeof content === "string" ? content : "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) open = null;
    else if (/^##\s+/.test(line)) {
      blocks.push({ type: "h", text: line.replace(/^##\s+/, ""), id: `part-${blocks.filter((b) => b.type === "h").length + 1}` });
      open = null;
    } else if (/^-\s+/.test(line)) {
      const item = line.replace(/^-\s+/, "");
      if (open?.type === "ul") open.items.push(item);
      else blocks.push((open = { type: "ul", items: [item] }));
    } else if (open?.type === "p") open.text += `\n${line}`;
    else blocks.push((open = { type: "p", text: line }));
  }
  return blocks;
}

export const tagsToInput = (tags) => (Array.isArray(tags) ? tags.join(", ") : "");

export function formatDay(value, timeZone) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone }).format(date);
}

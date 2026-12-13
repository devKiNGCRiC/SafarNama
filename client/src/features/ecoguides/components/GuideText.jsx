import React from "react";
import { parseArticle } from "../utils/guideFormat";

// The article itself: headings, lists and paragraphs.
const GuideText = ({ content }) => (
  <div className="gd-text">
    {parseArticle(content).map((b, i) =>
      b.type === "h" ? (
        <h2 key={i} id={b.id}>
          {b.text}
        </h2>
      ) : b.type === "ul" ? (
        <ul key={i}>
          {b.items.map((item, n) => (
            <li key={n}>{item}</li>
          ))}
        </ul>
      ) : (
        <p key={i}>{b.text}</p>
      ),
    )}
  </div>
);

export default GuideText;

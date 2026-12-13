import React, { useEffect, useRef, useState } from "react";

const CONTENT = 1200; // --page-w

// One line down the page: along the margin beside each [data-road] section, then across to the other
// side in the space between two sections. `y` only ever grows, so a scroll position has one place on it.
const draw = (page) => {
  const top = page.getBoundingClientRect().top;
  const width = page.clientWidth;
  const height = page.clientHeight;
  const margin = Math.max((width - CONTENT) / 2, 0);
  const near = margin > 40 ? Math.max(margin / 2, margin - 64) : width > 700 ? 11 : 7;
  const sections = [...page.querySelectorAll("[data-road]")].map((el) => {
    const box = el.getBoundingClientRect();
    return { end: box.bottom - top, pad: parseFloat(getComputedStyle(el).paddingTop) || 60 };
  });
  let x = near;
  let d = `M${x} 0`;
  sections.slice(0, -1).forEach(({ end }, i) => {
    const h = Math.min(sections[i + 1].pad, 90);
    const to = x === near ? width - near : near;
    d += `V${end - h}C${x} ${end + h * 0.35} ${to} ${end - h * 0.35} ${to} ${end + h}`;
    x = to;
  });
  const last = sections.at(-1)?.end ?? height;
  return { d: `${d}V${last}`, width, height, dawn: sections[0]?.end ?? 0 };
};

// The way travelled so far is drawn solid as the page scrolls, with the sun at its tip.
const Road = () => {
  const svg = useRef(null);
  const way = useRef(null);
  const sun = useRef(null);
  const [road, setRoad] = useState(null);

  useEffect(() => {
    const page = svg.current.parentElement;
    const watcher = new ResizeObserver(() =>
      setRoad((old) => {
        const next = draw(page);
        return old?.d === next.d && old.width === next.width ? old : next;
      }),
    );
    watcher.observe(page);
    // sections arrive as their data loads
    page.querySelectorAll("[data-road]").forEach((el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!road) return undefined;
    const path = way.current;
    const total = path.getTotalLength();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      path.style.strokeDasharray = "none";
      sun.current.style.display = "none";
      return undefined;
    }
    path.style.strokeDasharray = `${total} ${total}`;
    let frame = 0;
    const move = () => {
      frame = 0;
      const y = window.innerHeight * 0.6 - svg.current.getBoundingClientRect().top;
      let from = 0;
      let to = total;
      while (to - from > 1) {
        const mid = (from + to) / 2;
        if (path.getPointAtLength(mid).y < y) from = mid;
        else to = mid;
      }
      const at = path.getPointAtLength(from);
      path.style.strokeDashoffset = total - from;
      sun.current.setAttribute("transform", `translate(${at.x} ${at.y})`);
    };
    const onScroll = () => {
      frame = frame || requestAnimationFrame(move);
    };
    move();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [road]);

  const dawn = road ? road.dawn / road.height : 0;
  return (
    <svg ref={svg} className="road" aria-hidden="true" width={road?.width} height={road?.height}>
      {road && (
        <>
          <linearGradient id="road-ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={road.height}>
            <stop offset={Math.max(dawn - 0.012, 0)} stopColor="#e3b556" />
            <stop offset={dawn} stopColor="#8a1526" />
          </linearGradient>
          <path d={road.d} className="road-ahead" />
          <path d={road.d} className="road-done" ref={way} />
          <g ref={sun} className="road-sun">
            <circle r="15" />
            <circle r="8" />
          </g>
        </>
      )}
    </svg>
  );
};

export default Road;

import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Backpack, BookOpen, HeartHandshake, MapPinned, Search, X } from "lucide-react";
import useCursorList from "../../safargram/hooks/useCursorList";
import { getGuides } from "../api";
import GuideCard from "../components/GuideCard";
import { CATEGORY_HINTS, CATEGORY_LABELS } from "../utils/guideFormat";
import Scene from "../../../Components/Scene/Scene";
import "../../events/events.scss";
import "../guides.scss";

const SHELVES = [
  ["ALL", "All guides", "Everything we have written", BookOpen],
  ["SUSTAINABLE_TIPS", CATEGORY_LABELS.SUSTAINABLE_TIPS, CATEGORY_HINTS.SUSTAINABLE_TIPS, Backpack],
  ["BEST_PRACTICES", CATEGORY_LABELS.BEST_PRACTICES, CATEGORY_HINTS.BEST_PRACTICES, HeartHandshake],
  ["LOCAL_GUIDE", CATEGORY_LABELS.LOCAL_GUIDE, CATEGORY_HINTS.LOCAL_GUIDE, MapPinned],
];

const GuidesPage = () => {
  const isAdmin = useSelector((state) => state.auth.user?.role === "admin");
  // the topic and tag live in the address, so "back" from a guide returns to the same list
  const [params, setParams] = useSearchParams();
  const tag = params.get("tag") || "";
  const category = CATEGORY_LABELS[params.get("topic")] ? params.get("topic") : "ALL";
  const show = (next) => setParams(next, { replace: true });
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");

  // wait a moment after typing before asking the server
  useEffect(() => {
    const timer = setTimeout(() => setSearch(input.trim()), 300);
    return () => clearTimeout(timer);
  }, [input]);

  const { items, loading, loadingMore, error, hasMore, loadMore, reload } = useCursorList(
    (cursor) => getGuides({ category, search, tag, cursor }),
    [category, search, tag],
  );
  const filtered = Boolean(search || tag) || category !== "ALL";

  return (
    <>
      <Scene
        photo="rootBridge"
        title="Eco-guides"
        action={
          isAdmin && (
            <Link to="/admin/eco-guides" className="sn-btn yellow">
              Manage guides
            </Link>
          )
        }
      >
        <p>Short, practical reading before you pack: permits, homestays, wildlife and waste.</p>
      </Scene>
      <div className="ev-page">
        <div className="ev-wrap">
          <div className="gd-shelves" role="group" aria-label="Topics">
            {SHELVES.map(([key, label, hint, Icon]) => (
              <button key={key} type="button" aria-pressed={category === key} onClick={() => show(key === "ALL" ? {} : { topic: key })}>
                <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {label}
                  <small>{hint}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="sn-search">
            <Search size={20} aria-hidden="true" />
            <input
              className="sn-input"
              type="search"
              aria-label="Search guides"
              placeholder="Search the guides"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          {tag && (
            <button type="button" className="sn-chip gd-tagged" aria-label={`Stop showing only guides tagged ${tag}`} onClick={() => show(category === "ALL" ? {} : { topic: category })}>
              #{tag} <X size={16} aria-hidden="true" />
            </button>
          )}

          <div className="gd-results" aria-busy={loading}>
            {loading && (
              <>
                <span className="sn-sr" role="status">
                  Loading guides
                </span>
                <div className="gd-grid">
                  <div className="sn-skel gd-skel" />
                  <div className="sn-skel gd-skel" />
                  <div className="sn-skel gd-skel" />
                </div>
              </>
            )}
            {error && (
              <div className="sn-state" role="alert">
                <h2>We could not load the guides</h2>
                <p>{error}</p>
                <button type="button" className="sn-btn" onClick={reload}>
                  Try again
                </button>
              </div>
            )}
            {!loading && !error && items.length === 0 && (
              <div className="sn-state">
                <h2>{filtered ? "No guides match that" : "No guides have been published yet"}</h2>
                {filtered ? (
                  <button
                    type="button"
                    className="sn-btn"
                    onClick={() => {
                      setInput("");
                      setSearch("");
                      show({});
                    }}
                  >
                    See all guides
                  </button>
                ) : (
                  <>
                    <p>{isAdmin ? "Write the first one: a place you know well is a good start." : "Until then, travellers answer questions on the forum."}</p>
                    <Link to={isAdmin ? "/admin/eco-guides" : "/forum"} className="sn-btn">
                      {isAdmin ? "Write a guide" : "Go to the forum"}
                    </Link>
                  </>
                )}
              </div>
            )}

            {!loading && items.length > 0 && (
              <>
                {!filtered && <GuideCard guide={items[0]} lead />}
                <div className="gd-grid">
                  {(filtered ? items : items.slice(1)).map((guide) => (
                    <GuideCard key={guide._id} guide={guide} />
                  ))}
                </div>
                {hasMore && (
                  <div className="gd-more">
                    <button type="button" className="ev-btn ghost" onClick={loadMore} disabled={loadingMore}>
                      {loadingMore ? "Loading…" : "Show more guides"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default GuidesPage;

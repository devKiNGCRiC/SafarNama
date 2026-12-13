import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Pencil, Search } from "lucide-react";
import BlogCard from "../../Components/BlogCard/BlogCard";
import { currentUserId } from "../../utils/currentUser";
import { CATEGORIES, getStories } from "./story";
import Scene from "../../Components/Scene/Scene";
import "./story.scss";

const matches = (blog, words) =>
  [blog.title, blog.excerpt, blog.description, blog.category, blog.user?.username, ...(blog.tags || [])].join(" ").toLowerCase().includes(words);

const Blogs = () => {
  const me = currentUserId(useSelector((state) => state.auth));
  const [blogs, setBlogs] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let alive = true;
    setFailed(false);
    getStories()
      .then((list) => alive && setBlogs(list))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  const words = query.trim().toLowerCase();
  const shown = (blogs || []).filter((b) => (category === "All" || b.category === category) && matches(b, words));
  const filtering = words || category !== "All";

  return (
    <>
      <Scene
        photo="mountains"
        title="Travel stories"
        action={
          <div className="story-tools">
            <Link to="/myblog" className="sn-btn ghost">
              My stories
            </Link>
            <Link to="/create-blog" className="sn-btn">
              <Pencil size={18} aria-hidden="true" /> Write a story
            </Link>
          </div>
        }
      >
        <p>Longer reads from people who went.</p>
      </Scene>
      <div className="sn-wrap sn-page">
        <div className="sn-form">
          <div className="sn-search">
            <Search size={20} aria-hidden="true" />
            <input
              className="sn-input"
              type="search"
              aria-label="Search stories"
              placeholder="Search by place, title or writer"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="sn-chips" role="group" aria-label="Kind of story">
            {["All", ...CATEGORIES].map((c) => (
              <button key={c} type="button" className="sn-chip" aria-pressed={c === category} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {failed ? (
          <div className="sn-state" role="alert">
            <h2>The stories did not load</h2>
            <p>Check your connection and try again.</p>
            <button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </div>
        ) : !blogs ? (
          <div className="sn-grid story-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="sn-skel" style={{ height: 300 }} />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="sn-state" role="status">
            <h2>{filtering ? "No story matches that" : "No stories yet"}</h2>
            <p>{filtering ? "Try a different word, or look at every kind of story." : "Been somewhere worth telling about? Write the first one."}</p>
            {filtering ? (
              <button
                type="button"
                className="sn-btn ghost"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Show all stories
              </button>
            ) : (
              <Link to="/create-blog" className="sn-btn">
                Write a story
              </Link>
            )}
          </div>
        ) : (
          <div className="sn-grid story-grid">
            {shown.map((b, i) => (
              <BlogCard
                key={b._id}
                blog={b}
                lead={i === 0 && !filtering}
                mine={Boolean(me) && b.user?._id === me}
                onDeleted={(id) => setBlogs((list) => list.filter((x) => x._id !== id))}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Blogs;

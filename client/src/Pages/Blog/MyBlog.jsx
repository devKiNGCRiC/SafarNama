import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Pencil } from "lucide-react";
import BlogCard from "../../Components/BlogCard/BlogCard";
import { currentUserId } from "../../utils/currentUser";
import { getStoriesBy } from "./story";
import Scene from "../../Components/Scene/Scene";
import "./story.scss";

const MyBlog = () => {
  const me = currentUserId(useSelector((state) => state.auth));
  const [blogs, setBlogs] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    getStoriesBy(me)
      .then((list) => alive && setBlogs([...list].reverse())) // newest first
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [me, attempt]);

  return (
    <>
      <Scene
        photo="mountains"
        size="low"
        title="My stories"
        crumbs={
          <nav className="sn-crumbs" aria-label="Breadcrumb">
            <Link to="/blogs">Travel stories</Link>
            <span aria-hidden="true">/</span>
            <span>My stories</span>
          </nav>
        }

        action={
          <Link to="/create-blog" className="sn-btn">
            <Pencil size={18} aria-hidden="true" /> Write a story
          </Link>
        }
      />
      <div className="sn-wrap sn-page">
        {failed ? (
          <div className="sn-state" role="alert">
            <h2>Your stories did not load</h2>
            <button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </div>
        ) : !blogs ? (
          <div className="sn-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="sn-skel" style={{ height: 300 }} />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="sn-state">
            <h2>You have not written one yet</h2>
            <p>Start with one day from your last trip: where you were, what went wrong, what you would do again.</p>
          </div>
        ) : (
          <div className="sn-grid">
            {blogs.map((b) => (
              <BlogCard key={b._id} blog={b} mine onDeleted={(id) => setBlogs((list) => list.filter((x) => x._id !== id))} />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default MyBlog;

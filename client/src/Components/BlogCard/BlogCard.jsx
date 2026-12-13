import React from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Pencil, Trash2 } from "lucide-react";
import Photo from "../common/Photo";
import "../Place/place.scss";
import { deleteStory, readMinutes, storyDate } from "../../Pages/Blog/story";

// One story in a list. `compact` leaves the writer out (profile pages). Owners get edit and delete; `lead` is the wide version for the newest one.
const BlogCard = ({ blog, mine, lead, compact, onDeleted }) => {
  const remove = async () => {
    if (!window.confirm(`Delete “${blog.title}”? This cannot be undone.`)) return;
    try {
      await deleteStory(blog._id);
      toast.success("Story deleted");
      onDeleted?.(blog._id);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not delete the story");
    }
  };

  return (
    <article className={`story-card ${lead ? "lead" : ""}`}>
      <Link to={`/blog/${blog._id}`} className="tile">
        <Photo src={blog.image} alt="" loading={lead ? "eager" : "lazy"} />
        <span className="tile-text">
          <h2>{blog.title}</h2>
          <span className="story-line">{blog.excerpt || blog.description}</span>
          <span className="story-by">
            {compact
              ? storyDate(blog.createdAt)
              : `${blog.user?.username || "A former member"}, ${storyDate(blog.createdAt)}, ${readMinutes(blog.description)} min read`}
          </span>
        </span>
      </Link>
      {mine && (
        <div className="story-tools">
          <Link to={`/blog-details/${blog._id}`} className="sn-btn ghost small">
            <Pencil size={16} aria-hidden="true" /> Edit
          </Link>
          <button type="button" className="sn-btn ghost small" onClick={remove}>
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
        </div>
      )}
    </article>
  );
};

export default BlogCard;

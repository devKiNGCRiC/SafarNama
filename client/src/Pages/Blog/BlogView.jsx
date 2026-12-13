import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Heart, Pencil, Share2, Trash2 } from "lucide-react";
import { http } from "../../config/api";
import { currentUserId } from "../../utils/currentUser";
import Loader from "../../Components/Loader/Loader";
import { deleteStory, getStory, readMinutes, storyDate } from "./story";
import Scene from "../../Components/Scene/Scene";
import "./story.scss";

const BlogView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const me = currentUserId(useSelector((state) => state.auth));
  const [blog, setBlog] = useState(null);
  const [missing, setMissing] = useState(false);
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    let alive = true;
    setBlog(null);
    setMissing(false);
    getStory(id)
      .then((b) => alive && setBlog(b))
      .catch(() => alive && setMissing(true));
    return () => {
      alive = false;
    };
  }, [id]);

  if (missing) {
    return (
      <div className="sn-wrap narrow sn-page">
        <div className="sn-state" role="alert">
          <h1>We could not open that story</h1>
          <p>It may have been deleted by the person who wrote it, or your connection dropped.</p>
          <Link to="/blogs" className="sn-btn">
            See all stories
          </Link>
        </div>
      </div>
    );
  }
  if (!blog) return <Loader />;

  const like = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const { data } = await http[blog.likedByMe ? "delete" : "post"](`/api/v1/blog/${id}/like`);
      setBlog((b) => ({ ...b, ...data.data }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save your like");
    } finally {
      setLiking(false);
    }
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: blog.title, url }).catch(() => {}); // closing the share sheet is not an error
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this story? This cannot be undone.")) return;
    try {
      await deleteStory(id);
      toast.success("Story deleted");
      navigate("/myblog");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the story");
    }
  };

  const writer = blog.user?.username;
  const likes = blog.likeCount ?? 0;
  return (
    <article>
      <Scene
        size="tall"
        narrow
        photos={[blog.image]}
        title={blog.title}
        crumbs={
          <nav className="sn-crumbs" aria-label="Breadcrumb">
            <Link to="/blogs">Travel stories</Link>
            {blog.category && (
              <>
                <span aria-hidden="true">/</span>
                <span>{blog.category}</span>
              </>
            )}
          </nav>
        }
      >
        {blog.excerpt && <p>{blog.excerpt}</p>}
        <p className="story-byline">
          By{" "}
          {writer ? (
            <Link to={`/profile/${writer}`} className="sn-link">
              {writer}
            </Link>
          ) : (
            "a former member"
          )}
          , {storyDate(blog.createdAt)}, {readMinutes(blog.description)} min read
        </p>
      </Scene>
      <div className="sn-wrap narrow story">
        <div className="story-text">
          {blog.description
            .split("\n")
            .filter((p) => p.trim())
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
        </div>
        {blog.tags?.length > 0 && (
          <ul className="story-tags" aria-label="Tags">
            {blog.tags.map((t) => (
              <li key={t} className="sn-tag">
                {t}
              </li>
            ))}
          </ul>
        )}
        <footer className="story-foot">
          <div className="story-tools">
            <button
              type="button"
              className={`sn-btn ghost ${blog.likedByMe ? "liked" : ""}`}
              onClick={like}
              disabled={liking}
              aria-pressed={Boolean(blog.likedByMe)}
            >
              <Heart size={18} fill={blog.likedByMe ? "currentColor" : "none"} aria-hidden="true" />
              {blog.likedByMe ? "Liked" : "Like"}
              {likes > 0 && ` (${likes})`}
            </button>
            <button type="button" className="sn-btn ghost" onClick={share}>
              <Share2 size={18} aria-hidden="true" /> Share
            </button>
          </div>
          {me && me === blog.user?._id && (
            <div className="story-tools">
              <Link to={`/blog-details/${id}`} className="sn-btn ghost">
                <Pencil size={18} aria-hidden="true" /> Edit
              </Link>
              <button type="button" className="sn-btn ghost" onClick={remove}>
                <Trash2 size={18} aria-hidden="true" /> Delete
              </button>
            </div>
          )}
        </footer>
      </div>
    </article>
  );
};

export default BlogView;

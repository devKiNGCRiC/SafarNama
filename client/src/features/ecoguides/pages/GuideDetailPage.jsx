import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Heart, MessageCircle, Pencil, Send, Share2 } from "lucide-react";
import { addGuideComment, deleteGuideComment, getGuide, getGuides, likeGuide, unlikeGuide } from "../api";
import GuideCard from "../components/GuideCard";
import GuideForm from "../components/GuideForm";
import GuideText from "../components/GuideText";
import { categoryLabel, formatDay, parseArticle, readTimeText } from "../utils/guideFormat";
import Avatar from "../../../Components/common/Avatar";
import Loader from "../../../Components/Loader/Loader";
import Scene from "../../../Components/Scene/Scene";
import "../../events/events.scss";
import "../guides.scss";

const GuideDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const myId = String(user?.id || user?._id || "");
  const isAdmin = user?.role === "admin";

  const [guide, setGuide] = useState(null);
  const [more, setMore] = useState([]);
  const [error, setError] = useState("");
  const [liking, setLiking] = useState(false);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let alive = true;
    setGuide(null);
    setMore([]);
    setError("");
    setDraft("");
    setEditing(false);
    getGuide(id)
      .then((r) => alive && setGuide(r.data))
      .catch((e) => alive && setError(e.response?.status === 404 ? "This guide is not here any more" : "We could not open this guide"));
    getGuides()
      .then((r) => alive && setMore(r.data.filter((g) => g._id !== id)))
      .catch(() => {}); // only an extra
    return () => {
      alive = false;
    };
  }, [id]);

  const parts = useMemo(() => parseArticle(guide?.content).filter((b) => b.type === "h"), [guide?.content]);

  const needLogin = (what) => {
    toast.error(`Please log in to ${what}`);
    navigate("/auth", { state: { from: location } });
  };

  const toggleLike = async () => {
    if (!isAuthenticated) return needLogin("like guides");
    if (liking) return;
    setLiking(true);
    try {
      const res = guide.likedByMe ? await unlikeGuide(guide._id) : await likeGuide(guide._id);
      setGuide((g) => ({ ...g, ...res.data }));
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not update your like");
    } finally {
      setLiking(false);
    }
  };

  const share = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: guide.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* cancelled */
    }
  };

  const postComment = async (e) => {
    e.preventDefault();
    if (!draft.trim() || posting) return;
    setPosting(true);
    try {
      const res = await addGuideComment(guide._id, draft);
      setGuide((g) => ({ ...g, comments: [...g.comments, res.data], commentCount: g.commentCount + 1 }));
      setDraft("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not post your comment");
    } finally {
      setPosting(false);
    }
  };

  const removeComment = async (comment) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteGuideComment(guide._id, comment._id);
      setGuide((g) => ({ ...g, comments: g.comments.filter((c) => c._id !== comment._id), commentCount: g.commentCount - 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete the comment");
    }
  };

  if (error) {
    return (
      <div className="sn-wrap sn-page">
        <div className="sn-state" role="alert">
          <h1>{error}</h1>
          <Link to="/eco-guides" className="sn-btn">
            See all guides
          </Link>
        </div>
      </div>
    );
  }
  if (!guide) return <Loader />;

  // guides on the same topic first
  const related = [...more].sort((a, b) => (b.category === guide.category) - (a.category === guide.category)).slice(0, 3);
  const count = guide.comments.length;

  return (
    <>
      <Scene
        size="tall"
        photos={[guide.cover]}
        title={guide.title}
        crumbs={
          <nav className="sn-crumbs" aria-label="Breadcrumb">
            <Link to="/eco-guides">Eco-guides</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/eco-guides?topic=${guide.category}`}>{categoryLabel(guide.category)}</Link>
          </nav>
        }
      >
        <p>
          {guide.author ? `By ${guide.author.username}, ` : ""}
          {formatDay(guide.createdAt)}, {readTimeText(guide.readMinutes)}
        </p>
      </Scene>
      <div className="ev-page">
        <div className={`ev-wrap gd-columns ${parts.length > 1 ? "" : "single"}`}>
          {parts.length > 1 && (
            <nav className="gd-contents" aria-label="In this guide">
              <h2>In this guide</h2>
              <ul>
                {parts.map((p) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`}>{p.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="gd-main">
            <article>
              {guide.summary && <p className="gd-summary">{guide.summary}</p>}
              <GuideText content={guide.content} />

              {guide.tags.length > 0 && (
                <div className="gd-tags">
                  {guide.tags.map((t) => (
                    <Link key={t} to={`/eco-guides?tag=${encodeURIComponent(t)}`} className="sn-chip">
                      #{t}
                    </Link>
                  ))}
                </div>
              )}

              <div className="gd-actions">
                <button
                  type="button"
                  className={`ev-btn ghost ${guide.likedByMe ? "liked" : ""}`}
                  onClick={toggleLike}
                  disabled={liking}
                  aria-pressed={guide.likedByMe}
                  aria-label={`Helpful, ${guide.likeCount}`}
                >
                  <Heart size={18} fill={guide.likedByMe ? "currentColor" : "none"} aria-hidden="true" /> Helpful {guide.likeCount > 0 && guide.likeCount}
                </button>
                <button type="button" className="ev-btn ghost" onClick={share}>
                  <Share2 size={18} aria-hidden="true" /> Share
                </button>
                {isAdmin && (
                  <button type="button" className="ev-btn ghost" onClick={() => setEditing(true)}>
                    <Pencil size={18} aria-hidden="true" /> Edit
                  </button>
                )}
              </div>
            </article>

            <section className="gd-comments">
              <h2>
                <MessageCircle size={24} aria-hidden="true" /> {count === 0 ? "Comments" : count === 1 ? "1 comment" : `${count} comments`}
              </h2>
              {guide.comments.map((c) => (
                <div key={c._id} className="gd-comment">
                  <Avatar user={c.user} size={40} />
                  <div>
                    <p className="gd-by">
                      {c.user ? <Link to={`/profile/${c.user.username}`}>{c.user.username}</Link> : <strong>Deleted user</strong>}
                      <small>{formatDay(c.createdAt)}</small>
                      {(isAdmin || (c.user && String(c.user._id) === myId)) && (
                        <button type="button" className="ev-link" onClick={() => removeComment(c)}>
                          Delete
                        </button>
                      )}
                    </p>
                    <p className="gd-said">{c.content}</p>
                  </div>
                </div>
              ))}
              {isAuthenticated ? (
                <form onSubmit={postComment}>
                  <label htmlFor="gd-comment">{count === 0 ? "Been there? Add what you learned." : "Add to this"}</label>
                  <textarea id="gd-comment" className="sn-input" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} rows={3} />
                  <button className="ev-btn" disabled={posting || !draft.trim()}>
                    <Send size={18} aria-hidden="true" /> {posting ? "Posting…" : "Post comment"}
                  </button>
                </form>
              ) : (
                <p className="gd-join">
                  Been there? Add what you learned.{" "}
                  <button type="button" className="ev-btn" onClick={() => needLogin("comment")}>
                    Log in to comment
                  </button>
                </p>
              )}
            </section>
          </div>
        </div>

        {related.length > 0 && (
          <section className="ev-wrap gd-next">
            <h2>Read next</h2>
            <div className="gd-grid">
              {related.map((g) => (
                <GuideCard key={g._id} guide={g} />
              ))}
            </div>
          </section>
        )}

        {editing && (
          <GuideForm
            guide={guide}
            onClose={() => setEditing(false)}
            onSaved={(next) => {
              setGuide(next);
              setEditing(false);
            }}
          />
        )}
      </div>
    </>
  );
};

export default GuideDetailPage;

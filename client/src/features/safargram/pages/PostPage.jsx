import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPost } from "../api";
import Back from "../components/Back";
import PostCard from "../components/PostCard";
import CommentList from "../components/CommentList";
import SafarLayout from "../components/SafarLayout";
import "../safargram.scss";

const PostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setPost(null);
    setError("");
    getPost(id)
      .then((r) => alive && setPost(r.data))
      .catch(
        (e) =>
          alive &&
          setError(e.response?.status === 404 ? "This post no longer exists." : "Could not load the post."),
      );
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <SafarLayout>
      <Back />
      {error && <div className="sg-state">{error}</div>}
      {!post && !error && <div className="sg-state">Loading…</div>}
      {post && (
        <>
          <h1 className="sn-sr">Post by {post.author?.username || "a traveller"}</h1>
          <PostCard post={post} detail onChange={setPost} onDeleted={() => navigate("/safargram")} />
          <div className="sg-card sg-talk">
            <h2>Comments</h2>
            <CommentList
              postId={post._id}
              postAuthorId={post.author?._id}
              onCountChange={(delta) =>
                setPost((p) => ({ ...p, commentsCount: Math.max(0, p.commentsCount + delta) }))
              }
            />
          </div>
        </>
      )}
    </SafarLayout>
  );
};

export default PostPage;

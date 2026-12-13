import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { timeAgo } from "../../safargram/utils/timeAgo";
import { categoryLabel } from "../utils/forumFormat";
import Badges from "./Badges";
import CategoryIcon from "./CategoryIcon";
import "../forum.scss";

const ThreadCard = ({ thread }) => (
  <article className={`fm-card ${thread.isPinned ? "pinned" : ""}`}>
    <span className="fm-stone">
      <CategoryIcon category={thread.category} />
    </span>
    <div className="fm-card-main">
      <h3>
        <Link to={`/forum/${thread._id}`}>{thread.title}</Link>
      </h3>
      <p className="fm-excerpt">{thread.excerpt}</p>
      <div className="fm-meta">
        <span>{categoryLabel(thread.category)}</span>
        <span>
          by {thread.author?.username || "deleted user"}, {timeAgo(thread.createdAt)}
        </span>
        {thread.likeCount > 0 && (
          <span>
            <Heart size={15} aria-hidden="true" /> {thread.likeCount} {thread.likeCount === 1 ? "like" : "likes"}
          </span>
        )}
        <Badges thread={thread} />
      </div>
      {thread.tags.length > 0 && (
        <div className="fm-tags">
          {thread.tags.map((t) => (
            <Link key={t} to={`/forum?tag=${encodeURIComponent(t)}`}>
              #{t}
            </Link>
          ))}
        </div>
      )}
    </div>
    <p className="fm-count">
      <b>{thread.replyCount}</b> {thread.replyCount === 1 ? "reply" : "replies"}
    </p>
  </article>
);

export default ThreadCard;

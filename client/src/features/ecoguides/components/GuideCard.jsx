import React from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle } from "lucide-react";
import { categoryLabel, readTimeText } from "../utils/guideFormat";
import Photo from "../../../Components/common/Photo";
import "../guides.scss";

// A guide in the list. `lead` is the large version, for the newest one.
const GuideCard = ({ guide, lead = false }) => {
  const Title = lead ? "h2" : "h3";
  return (
    <article className={`gd-card ${lead ? "lead" : ""}`}>
      <div className="gd-cover">
        <Photo src={guide.cover} />
      </div>
      <div className="gd-body">
        <p className="gd-kind">
          {categoryLabel(guide.category)}, {readTimeText(guide.readMinutes)}
        </p>
        <Title>
          <Link to={`/eco-guides/${guide._id}`}>{guide.title}</Link>
        </Title>
        <p className="gd-excerpt">{guide.excerpt}</p>
        <p className="gd-meta">
          <span>{guide.author ? `By ${guide.author.username}` : "By a former member"}</span>
          {guide.likeCount > 0 && (
            <span>
              <Heart size={15} aria-hidden="true" /> {guide.likeCount}
              <span className="sn-sr"> likes</span>
            </span>
          )}
          {guide.commentCount > 0 && (
            <span>
              <MessageCircle size={15} aria-hidden="true" /> {guide.commentCount}
              <span className="sn-sr"> comments</span>
            </span>
          )}
        </p>
      </div>
    </article>
  );
};

export default GuideCard;

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Loader from "../../Components/Loader/Loader";
import StoryForm from "./StoryForm";
import { getStory } from "./story";

// Edit a story that is already published.
const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setInitial(null);
    setFailed(false);
    getStory(id)
      .then(
        (b) =>
          alive &&
          setInitial({
            title: b.title || "",
            description: b.description || "",
            image: b.image || "",
            excerpt: b.excerpt || "",
            category: b.category || "Travel",
            tags: (b.tags || []).join(", "),
          }),
      )
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [id]);

  if (failed) {
    return (
      <div className="sn-wrap narrow sn-page">
        <div className="sn-state" role="alert">
          <h1>We could not open that story</h1>
          <Link to="/myblog" className="sn-btn">
            Go to my stories
          </Link>
        </div>
      </div>
    );
  }
  if (!initial) return <Loader />;

  return (
    <div className="sn-wrap narrow sn-page">
      <nav className="sn-crumbs" aria-label="Breadcrumb">
        <Link to="/myblog">My stories</Link>
        <span aria-hidden="true">/</span>
        <span>Edit</span>
      </nav>
      <header className="sn-head">
        <h1>Edit your story</h1>
      </header>
      <StoryForm
        id={id}
        initial={initial}
        onSaved={() => {
          toast.success("Changes saved");
          navigate(`/blog/${id}`);
        }}
      >
        <Link to={`/blog/${id}`} className="sn-btn ghost">
          Cancel
        </Link>
      </StoryForm>
    </div>
  );
};

export default BlogDetails;

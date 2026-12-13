import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import StoryForm from "./StoryForm";
import Scene from "../../Components/Scene/Scene";

const KEY = "blogDraft";
const EMPTY = { title: "", description: "", image: "", excerpt: "", category: "Travel", tags: "" };

const readDraft = () => {
  try {
    const draft = JSON.parse(localStorage.getItem(KEY));
    return draft && Object.fromEntries(Object.keys(EMPTY).map((k) => [k, draft[k] || EMPTY[k]]));
  } catch {
    return null;
  }
};
const keepDraft = (form) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...form, savedAt: new Date().toISOString() }));
  } catch {
    // storage is full or blocked: writing still works, only the safety copy is missing
  }
};

const CreateBlog = () => {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(readDraft);
  const [round, setRound] = useState(0); // a new number gives a fresh, empty form

  const startOver = () => {
    if (!window.confirm("Clear everything you have written here?")) return;
    localStorage.removeItem(KEY);
    setDraft(null);
    setRound((n) => n + 1);
  };

  return (
    <>
      <Scene
        photo="mountains"
        size="low"
        narrow
        title="Write a story"
        crumbs={
          <nav className="sn-crumbs" aria-label="Breadcrumb">
            <Link to="/blogs">Travel stories</Link>
            <span aria-hidden="true">/</span>
            <span>Write</span>
          </nav>
        }
      >
        <p>
          {draft
            ? "This is the draft you left here. Carry on."
            : "Tell it the way you would tell a friend. What you type is kept on this device until you publish."}
        </p>
      </Scene>
      <div className="sn-wrap narrow sn-page">
        <StoryForm
          key={round}
          initial={draft || EMPTY}
          onChange={keepDraft}
          onSaved={() => {
            localStorage.removeItem(KEY);
            toast.success("Story published");
            navigate("/myblog");
          }}
        >
          <button type="button" className="sn-btn ghost" onClick={startOver}>
            Start over
          </button>
        </StoryForm>
      </div>
    </>
  );
};

export default CreateBlog;

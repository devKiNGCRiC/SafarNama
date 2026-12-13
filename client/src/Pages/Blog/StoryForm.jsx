import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus } from "lucide-react";
import TextField from "../../Components/common/TextField";
import { CATEGORIES, parseTags, saveStory, uploadCover } from "./story";
import "./story.scss";

const MAX_MB = 5;
const SUGGESTED = ["solo-travel", "trekking", "mountains", "wildlife", "street-food", "festivals", "roadtrip", "camping", "photography", "budget"];

// Writing and editing share this form. `id` is set when editing; onChange (optional) gets every edit.
const StoryForm = ({ id, initial, onChange, onSaved, children }) => {
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial.image);
  const [byLink, setByLink] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState("");

  // a picked file is shown from memory; let go of it when it changes
  useEffect(() => {
    if (!file) {
      setPreview(form.image);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, form.image]);

  const set = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    setErrors((e) => ({ ...e, [name]: "", submit: "" }));
    onChange?.(next);
  };
  const field = (name) => ({ name, value: form[name], onChange: (e) => set(name, e.target.value), error: errors[name] });

  const pick = (e) => {
    const picked = e.target.files[0];
    if (!picked) return;
    if (!picked.type.startsWith("image/")) return setErrors((x) => ({ ...x, image: "Choose a photo: JPG, PNG or WebP" }));
    if (picked.size > MAX_MB * 1024 * 1024) return setErrors((x) => ({ ...x, image: `That photo is over ${MAX_MB} MB. Choose a smaller one.` }));
    setErrors((x) => ({ ...x, image: "" }));
    setFile(picked);
  };

  const tags = parseTags(form.tags);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const found = {};
    if (!form.title.trim()) found.title = "Give your story a title";
    if (!form.description.trim()) found.description = "Write your story first";
    if (!file && !form.image.trim()) found.image = "Add a cover photo";
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error(Object.values(found)[0]);
      return;
    }
    try {
      let image = form.image.trim();
      if (file) {
        setBusy("Uploading the photo…");
        image = await uploadCover(file);
      }
      setBusy("Saving…");
      await saveStory(id, { ...form, title: form.title.trim(), image, tags });
      onSaved();
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || "Your story was not saved. Check your connection and try again." });
      setBusy("");
    }
  };

  return (
    <form onSubmit={submit} className="sn-form" noValidate>
      <TextField label="Title" maxLength={100} {...field("title")} />
      <TextField label="One line about it" optional maxLength={200} hint="Shown under the title in lists" {...field("excerpt")} />

      <div className="sn-field">
        <span className="label">Cover photo</span>
        <div className={`story-drop ${preview ? "full" : ""}`}>
          {preview ? (
            <img src={preview} alt="Cover preview" />
          ) : (
            <span>
              <ImagePlus size={30} strokeWidth={1.6} aria-hidden="true" />
              <b>Choose a photo or drop it here</b>
              JPG, PNG or WebP, up to {MAX_MB} MB
            </span>
          )}
          <input type="file" accept="image/*" onChange={pick} aria-label={preview ? "Change the cover photo" : "Choose a cover photo"} />
        </div>
        {preview && <small>Click the photo to change it.</small>}
        {errors.image && (
          <span className="error" role="alert">
            {errors.image}
          </span>
        )}
        {byLink ? (
          <input
            className="sn-input"
            type="url"
            aria-label="Link to a photo"
            placeholder="https://"
            value={form.image}
            onChange={(e) => {
              setFile(null);
              set("image", e.target.value);
            }}
          />
        ) : (
          <button type="button" className="sn-link" style={{ justifySelf: "start", minHeight: 40 }} onClick={() => setByLink(true)}>
            Use a link to a photo instead
          </button>
        )}
      </div>

      <TextField
        label="Your story"
        as="textarea"
        rows={14}
        maxLength={5000}
        hint={`Leave an empty line between paragraphs. ${form.description.length.toLocaleString("en-IN")} of 5,000 characters used.`}
        {...field("description")}
        className="sn-input story-body"
      />

      <div className="row">
        <TextField label="Kind of story" as="select" {...field("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </TextField>
        <TextField label="Tags" optional maxLength={200} hint="Up to 10, separated by commas" {...field("tags")} />
      </div>
      <div className="sn-chips" aria-label="Tag ideas" role="group">
        {SUGGESTED.filter((t) => !tags.includes(t)).map((t) => (
          <button key={t} type="button" className="sn-chip" onClick={() => set("tags", [...tags, t].join(", "))}>
            + {t}
          </button>
        ))}
      </div>

      {errors.submit && (
        <p className="sn-note bad" role="alert">
          {errors.submit}
        </p>
      )}
      <div className="story-actions">
        <button type="submit" className="sn-btn" disabled={Boolean(busy)}>
          {busy || (id ? "Save changes" : "Publish story")}
        </button>
        {children}
      </div>
    </form>
  );
};

export default StoryForm;

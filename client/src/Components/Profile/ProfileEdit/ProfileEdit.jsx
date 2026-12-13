import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { toast } from "react-hot-toast";
import { SOCIAL_PLATFORMS, platformLabel, safeHref } from "../../../features/profile/utils/profileLinks";
import TextField from "../../common/TextField";

const TEXT = ["firstName", "lastName", "bio", "location", "occupation", "website"];

// The profile picture and cover photo are changed on the profile header itself.
const ProfileEdit = ({ user, profile, onClose, onSave }) => {
  const dialog = useRef(null);
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    bio: profile?.bio || "",
    location: profile?.location || "",
    occupation: profile?.occupation || "",
    website: profile?.website || "",
    interests: profile?.interests || [],
    socialLinks: profile?.socialLinks || [],
  });
  const [interest, setInterest] = useState("");
  const [link, setLink] = useState({ platform: "", url: "" });
  const [problem, setProblem] = useState({}); // { interest, link, submit }
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const field = (name) => ({ name, value: form[name], onChange: (e) => set(name, e.target.value) });
  const without = (name, index) => set(name, form[name].filter((_, i) => i !== index));

  const addInterest = () => {
    const value = interest.trim();
    if (!value) return;
    let wrong = "";
    if (form.interests.some((i) => i.toLowerCase() === value.toLowerCase())) wrong = "That one is already on your list";
    else if (form.interests.length >= 10) wrong = "Ten interests is the most you can add";
    setProblem({ interest: wrong });
    if (wrong) return;
    set("interests", [...form.interests, value]);
    setInterest("");
  };

  const addLink = () => {
    const url = safeHref(link.url);
    let wrong = "";
    if (!link.platform) wrong = "Choose where the link goes";
    else if (!url) wrong = "Enter a full web address, like https://instagram.com/yourname";
    else if (form.socialLinks.length >= 5) wrong = "Five links is the most you can add";
    else if (form.socialLinks.some((l) => l.platform === link.platform)) wrong = `You already have a ${platformLabel(link.platform)} link`;
    setProblem({ link: wrong });
    if (wrong) return;
    set("socialLinks", [...form.socialLinks, { platform: link.platform, url }]);
    setLink({ platform: "", url: "" });
  };

  // Enter adds the item instead of saving the whole form
  const onEnter = (action) => (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    action();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setProblem({});
    // Send every field, empty ones included, so a bio, website or list can be cleared.
    // The server checks and cleans each value and explains what is wrong.
    const trimmed = Object.fromEntries(TEXT.map((k) => [k, form[k].trim()]));
    try {
      const result = await onSave({ ...form, ...trimmed });
      if (!result.success) throw new Error(result.error);
      toast.success("Profile saved");
      onClose();
    } catch (err) {
      setProblem({ submit: err.message || "Your profile was not saved. Please try again." });
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} className="sn-dialog" aria-labelledby="pf-edit-title" onClose={onClose}>
      <header>
        <h2 id="pf-edit-title">Edit profile</h2>
        <button type="button" className="sn-iconbtn" onClick={onClose} aria-label="Close">
          <X size={24} />
        </button>
      </header>
      <form onSubmit={submit} className="sn-form">
        <div className="row">
          <TextField label="First name" maxLength={50} autoComplete="given-name" {...field("firstName")} />
          <TextField label="Last name" maxLength={50} autoComplete="family-name" {...field("lastName")} />
        </div>
        <TextField label="About you" as="textarea" rows={4} maxLength={500} hint={`${form.bio.length} of 500 characters`} {...field("bio")} />
        <div className="row">
          <TextField label="Where you are based" maxLength={80} {...field("location")} />
          <TextField label="What you do" maxLength={80} {...field("occupation")} />
        </div>
        <TextField label="Website" maxLength={200} inputMode="url" placeholder="https://" {...field("website")} />

        <div className="sn-field">
          <span className="label">Interests</span>
          {form.interests.length > 0 && (
            <ul className="pf-picked">
              {form.interests.map((i, n) => (
                <li key={i}>
                  {i}
                  <button type="button" onClick={() => without("interests", n)} aria-label={`Remove ${i}`}>
                    <X size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="pf-add">
            <input
              className="sn-input"
              aria-label="Add an interest"
              placeholder="Trekking, birding, street food"
              maxLength={30}
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              onKeyDown={onEnter(addInterest)}
            />
            <button type="button" className="sn-btn ghost" onClick={addInterest}>
              Add
            </button>
          </div>
          {problem.interest && <span className="error" role="alert">{problem.interest}</span>}
        </div>

        <div className="sn-field">
          <span className="label">Links</span>
          {form.socialLinks.length > 0 && (
            <ul className="pf-links">
              {form.socialLinks.map((l, n) => (
                <li key={l.platform}>
                  <span>
                    <b>{platformLabel(l.platform)}</b> {l.url}
                  </span>
                  <button type="button" className="sn-iconbtn" onClick={() => without("socialLinks", n)} aria-label={`Remove ${platformLabel(l.platform)}`}>
                    <X size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="pf-add">
            <select className="sn-input" aria-label="Where the link goes" value={link.platform} onChange={(e) => setLink({ ...link, platform: e.target.value })}>
              <option value="">Choose a site</option>
              {SOCIAL_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              className="sn-input"
              aria-label="Web address"
              placeholder="https://"
              inputMode="url"
              value={link.url}
              onChange={(e) => setLink({ ...link, url: e.target.value })}
              onKeyDown={onEnter(addLink)}
            />
            <button type="button" className="sn-btn ghost" onClick={addLink}>
              Add
            </button>
          </div>
          {problem.link && <span className="error" role="alert">{problem.link}</span>}
        </div>

        {problem.submit && (
          <p className="sn-note bad" role="alert">
            {problem.submit}
          </p>
        )}
        <footer>
          <button type="button" className="sn-btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="sn-btn" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </button>
        </footer>
      </form>
    </dialog>
  );
};

export default ProfileEdit;

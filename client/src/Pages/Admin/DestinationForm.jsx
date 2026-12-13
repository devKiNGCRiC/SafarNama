import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { http } from "../../config/api";
import AdminLayout from "../../features/admin/components/AdminLayout";
import TextField from "../../Components/common/TextField";
import "./DestinationForm.scss";

const CATEGORIES = ["Mountain", "Nature", "Park", "Beach", "Recommended"]; // the ones the server accepts
const TEXTS = ["name", "address", "description", "history", "significance"];
// Lists whose items have several fields
const LISTS = {
  activities: { title: "Things to do", add: "Add an activity", fields: [["name", "Name"], ["duration", "How long"], ["description", "Description"], ["image", "Link to a photo"]] },
  cuisine: { title: "Food", add: "Add a dish", fields: [["name", "Name"], ["description", "Description"], ["image", "Link to a photo"]] },
};
const EMPTY = {
  ...Object.fromEntries(TEXTS.map((k) => [k, ""])),
  images: [""],
  category: [],
  activities: [],
  cuisine: [],
  featured: false,
  latitude: "",
  longitude: "",
};

const toForm = (d) => ({
  ...EMPTY,
  ...Object.fromEntries(TEXTS.map((k) => [k, d[k] || ""])),
  images: d.images?.length ? d.images : [""],
  category: [].concat(d.category || []),
  activities: d.activities || [],
  cuisine: d.cuisine || [],
  featured: Boolean(d.featured),
  longitude: d.location?.coordinates?.[0] ?? "",
  latitude: d.location?.coordinates?.[1] ?? "",
});

// Only what this form edits is sent, so the destination's other details stay as they are.
const toBody = ({ latitude, longitude, ...f }) => ({
  ...f,
  images: f.images.map((x) => x.trim()).filter(Boolean),
  activities: f.activities.filter((x) => x.name?.trim()),
  cuisine: f.cuisine.filter((x) => x.name?.trim()),
  ...(latitude !== "" && longitude !== "" && { location: { type: "Point", coordinates: [Number(longitude), Number(latitude)] } }),
});

const DestinationForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState(id ? null : EMPTY); // null while loading
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return undefined;
    let alive = true;
    http
      .get(`/api/v1/destinations/${id}`)
      .then((r) => alive && setForm(toForm(r.data.data)))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [id]);

  const title = id ? "Edit destination" : "Add a destination";
  if (!form) {
    return (
      <AdminLayout title={title}>
        <p className="ad-state">{failed ? "This destination did not load. Reload the page to try again." : "Loading…"}</p>
      </AdminLayout>
    );
  }

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const field = (name) => ({ name, value: form[name], onChange: (e) => set(name, e.target.value) });
  const replaceAt = (name, i, value) => set(name, form[name].map((x, n) => (n === i ? value : x)));
  const removeAt = (name, i) => set(name, form[name].filter((_, n) => n !== i));

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if ((form.latitude === "") !== (form.longitude === "")) return setError("Fill in both latitude and longitude, or leave both empty");
    setError("");
    setSaving(true);
    try {
      await (id ? http.put(`/api/v1/destinations/${id}`, toBody(form)) : http.post("/api/v1/destinations", toBody(form)));
      toast.success(id ? "Destination saved" : "Destination added");
      navigate("/admin/destinations");
    } catch (err) {
      setError(err.response?.data?.message || "The destination was not saved. Please try again.");
      setSaving(false);
    }
  };

  return (
    <AdminLayout title={title}>
      <form onSubmit={submit} className="sn-panel sn-form dest-form">
        <div className="row">
          <TextField label="Name" required {...field("name")} />
          <TextField label="District and state" required placeholder="Lower Subansiri, Arunachal Pradesh" {...field("address")} />
        </div>
        <div className="row">
          <TextField label="Latitude" optional type="number" step="any" min={6} max={38} placeholder="27.5880" {...field("latitude")} />
          <TextField label="Longitude" optional type="number" step="any" min={68} max={98} placeholder="93.8280" {...field("longitude")} />
        </div>
        <p className="dest-hint">Without coordinates the place is missing from the map. In Google Maps, right-click the spot to copy them: latitude comes first.</p>

        <TextField label="About" as="textarea" rows={4} required {...field("description")} />
        <TextField label="History" as="textarea" rows={3} required {...field("history")} />
        <TextField label="Why it matters" as="textarea" rows={3} required {...field("significance")} />

        <div className="sn-field" role="group" aria-label="Kind of place">
          <span className="label">Kind of place</span>
          <div className="sn-chips">
            {CATEGORIES.map((c) => {
              const on = form.category.includes(c);
              return (
                <button key={c} type="button" className="sn-chip" aria-pressed={on} onClick={() => set("category", on ? form.category.filter((x) => x !== c) : [...form.category, c])}>
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <fieldset>
          <legend>Photos</legend>
          {form.images.map((src, i) => (
            <div key={i} className="dest-line">
              {/^https?:|^\//.test(src) && <img key={src} src={src} alt="" onError={(e) => (e.target.hidden = true)} />}
              <input className="sn-input" inputMode="url" aria-label={`Link to photo ${i + 1}`} placeholder="https://" value={src} onChange={(e) => replaceAt("images", i, e.target.value)} />
              <button type="button" className="sn-btn ghost" onClick={() => removeAt("images", i)} aria-label={`Remove photo ${i + 1}`}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="sn-btn ghost small" onClick={() => set("images", [...form.images, ""])}>
            Add a photo
          </button>
        </fieldset>

        {Object.entries(LISTS).map(([name, list]) => (
          <fieldset key={name}>
            <legend>{list.title}</legend>
            {form[name].map((item, i) => (
              <div key={item._id || i} className="dest-item">
                <div className="row">
                  {list.fields.map(([key, label]) => (
                    <TextField key={key} label={label} value={item[key] || ""} onChange={(e) => replaceAt(name, i, { ...item, [key]: e.target.value })} />
                  ))}
                </div>
                <button type="button" className="sn-btn ghost small" onClick={() => removeAt(name, i)} aria-label={`Remove ${item.name || "this one"}`}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="sn-btn ghost small" onClick={() => set(name, [...form[name], {}])}>
              {list.add}
            </button>
          </fieldset>
        ))}

        <label className="dest-check">
          <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
          Show on the home page
        </label>
        {error && (
          <p className="sn-note bad" role="alert">
            {error}
          </p>
        )}
        <div className="dest-actions">
          <button type="submit" className="sn-btn" disabled={saving}>
            {saving ? "Saving…" : id ? "Save changes" : "Add destination"}
          </button>
          <Link to="/admin/destinations" className="sn-btn ghost">
            Cancel
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
};

export default DestinationForm;

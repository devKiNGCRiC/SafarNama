import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getSavedDestinations, unsaveDestination } from "../../../api/profileRequest";
import DestinationCard from "../../Place/DestinationCard";

// Profile -> Saved -> Destinations
const SavedItems = () => {
  const [places, setPlaces] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    getSavedDestinations()
      .then((r) => alive && setPlaces(r.data))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const remove = async (place) => {
    try {
      await unsaveDestination(place._id);
      setPlaces((list) => list.filter((d) => d._id !== place._id));
      toast.success(`${place.name} removed`);
    } catch (e) {
      toast.error(e?.message || "Could not remove that place");
    }
  };

  if (failed) return <p className="sn-state" role="alert">Your saved places did not load. Reload the page to try again.</p>;
  if (!places) return <div className="sn-skel" style={{ height: 240 }} />;
  if (places.length === 0) {
    return (
      <div className="sn-state">
        <h3>Nothing saved yet</h3>
        <p>Open a destination and press Save to keep it here.</p>
        <Link to="/destinations" className="sn-btn">
          See destinations
        </Link>
      </div>
    );
  }
  return (
    <ul className="sn-grid">
      {places.map((d) => (
        <li key={d._id} className="pf-place">
          <DestinationCard destination={d} />
          <button type="button" className="sn-btn ghost small" onClick={() => remove(d)} aria-label={`Remove ${d.name} from saved`}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
};

export default SavedItems;

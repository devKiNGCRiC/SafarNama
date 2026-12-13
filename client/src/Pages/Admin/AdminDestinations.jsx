import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { http } from "../../config/api";
import AdminLayout from "../../features/admin/components/AdminLayout";

const AdminDestinations = () => {
  const [destinations, setDestinations] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    http
      .get("/api/v1/destinations")
      .then((r) => alive && setDestinations(r.data.data))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const remove = async (d) => {
    if (!window.confirm(`Delete ${d.name} and its reviews? This cannot be undone.`)) return;
    try {
      await http.delete(`/api/v1/destinations/${d._id}`);
      setDestinations((list) => list.filter((x) => x._id !== d._id));
      toast.success(`${d.name} deleted`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete that destination");
    }
  };

  return (
    <AdminLayout title="Destinations">
      <p style={{ marginBottom: "1rem" }}>
        <Link to="/admin/destinations/new" className="sn-btn">
          Add a destination
        </Link>
      </p>
      {failed && <p className="ad-state" role="alert">The destinations did not load. Reload the page to try again.</p>}
      {!failed && !destinations && <p className="ad-state">Loading…</p>}
      {destinations?.length === 0 && <p className="ad-state">No destinations yet.</p>}
      {destinations?.length > 0 && (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Where</th>
                <th>On the map</th>
                <th>On the home page</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {destinations.map((d) => (
                <tr key={d._id}>
                  <td>
                    <Link to={`/destinations/${d._id}`} className="sn-link">
                      {d.name}
                    </Link>
                  </td>
                  <td>{d.address}</td>
                  <td>{d.location?.coordinates?.length === 2 ? "Yes" : "No, add coordinates"}</td>
                  <td>{d.featured ? "Yes" : "No"}</td>
                  <td>
                    <div className="ad-actions">
                      <Link to={`/admin/destinations/edit/${d._id}`} className="sn-btn ghost small" aria-label={`Edit ${d.name}`}>
                        Edit
                      </Link>
                      <button type="button" className="sn-btn ghost small" onClick={() => remove(d)} aria-label={`Delete ${d.name}`}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDestinations;

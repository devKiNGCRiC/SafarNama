import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { http } from "../../config/api";
import { rupees } from "../../utils/money";
import "../Booking/booking.scss";

const STATUS = { PENDING: "Waiting for payment", CONFIRMED: "Confirmed", CANCELLED: "Cancelled", COMPLETED: "Finished" };
const day = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

const BookingHistory = () => {
  const [bookings, setBookings] = useState(null); // null while loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    http
      .get("/api/v1/booking")
      .then((r) => alive && setBookings(r.data.data || []))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const cancel = async (b) => {
    if (!window.confirm(`Cancel your booking for ${b.tourName}?`)) return;
    try {
      await http.patch(`/api/v1/booking/${b._id}`, { status: "CANCELLED" });
      setBookings((list) => list.map((x) => (x._id === b._id ? { ...x, status: "CANCELLED" } : x)));
      toast.success("Booking cancelled");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not cancel the booking");
    }
  };

  return (
    <div className="sn-wrap narrow sn-page">
      <header className="sn-head">
        <h1>My bookings</h1>
      </header>
      {failed && <p className="sn-note bad" role="alert">Your bookings did not load. Reload the page to try again.</p>}
      {!failed && !bookings && <div className="sn-skel" style={{ height: 200 }} />}
      {bookings?.length === 0 && (
        <div className="sn-state">
          <h2>No bookings yet</h2>
          <Link to="/tours" className="sn-btn">
            See tours
          </Link>
        </div>
      )}
      {bookings?.length > 0 && (
        <ul className="booking-list">
          {bookings.map((b) => (
            <li key={b._id}>
              <div>
                <h2>{b.tourName}</h2>
                <p>
                  {day(b.bookAt)}, {b.guestSize} {b.guestSize === 1 ? "person" : "people"}, {rupees(b.totalAmount)}
                </p>
              </div>
              <div className="booking-side">
                <span className="sn-tag">{STATUS[b.status] || b.status}</span>
                {b.status === "CONFIRMED" && (
                  <button type="button" className="sn-btn ghost small" onClick={() => cancel(b)}>
                    Cancel
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BookingHistory;

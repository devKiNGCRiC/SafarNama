import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { http } from "../../config/api";
import { rupees } from "../../utils/money";
import TextField from "../../Components/common/TextField";
import "./booking.scss";

const day = (d) => new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });

// Opened from a tour page, which passes the chosen tour, date and number of people.
const TourBooking = () => {
  const { state: trip } = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    fullName: [user?.firstName, user?.lastName].filter(Boolean).join(" "),
    email: user?.email || "",
    phone: "",
    specialRequirements: "",
    agreed: false,
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  if (!trip?.tourId) return <Navigate to="/tours" replace />;

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "", submit: "" }));
  };
  const field = (name) => ({ name, value: form[name], onChange: (e) => set(name, e.target.value), error: errors[name] });

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const found = {};
    if (!form.fullName.trim()) found.fullName = "Enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Enter your full email address";
    if (!/^\d{10}$/.test(form.phone.trim())) found.phone = "Enter a 10-digit phone number";
    if (!form.agreed) found.agreed = "Accept the terms to go on";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      const res = await http.post("/api/v1/booking", {
        tourId: trip.tourId,
        tourName: trip.tourName,
        userEmail: form.email.trim(),
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        guestSize: trip.participants,
        bookAt: trip.selectedDate,
        totalAmount: trip.totalPrice,
        specialRequirements: form.specialRequirements.trim(),
      });
      // replace: going back must not book the tour twice
      navigate("/payment", { state: { bookingId: res.data.data._id, amount: trip.totalPrice, tourName: trip.tourName }, replace: true });
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || "Your booking was not saved. Please try again." });
      setSending(false);
    }
  };

  return (
    <div className="sn-wrap sn-page">
      <header className="sn-head">
        <h1>Book this tour</h1>
      </header>
      <div className="booking">
        <form onSubmit={submit} className="sn-panel sn-form" noValidate>
          <TextField label="Full name" autoComplete="name" {...field("fullName")} />
          <div className="row">
            <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
            <TextField label="Phone" type="tel" autoComplete="tel-national" {...field("phone")} />
          </div>
          <TextField label="Anything we should know" optional as="textarea" rows={4} hint="Food, health or access needs" {...field("specialRequirements")} />
          <div className="sn-field">
            <label className="booking-check">
              <input type="checkbox" checked={form.agreed} onChange={(e) => set("agreed", e.target.checked)} />I accept the terms and conditions
            </label>
            {errors.agreed && <span className="error" role="alert">{errors.agreed}</span>}
          </div>
          {errors.submit && (
            <p className="sn-note bad" role="alert">
              {errors.submit}
            </p>
          )}
          <button type="submit" className="sn-btn" disabled={sending}>
            {sending ? "Saving your booking…" : "Go to payment"}
          </button>
        </form>
        <aside className="sn-panel">
          <h2>{trip.tourName}</h2>
          <dl className="booking-facts">
            <div><dt>Date</dt><dd>{day(trip.selectedDate)}</dd></div>
            <div><dt>People</dt><dd>{trip.participants}</dd></div>
            {trip.destination && <div><dt>Where</dt><dd>{trip.destination}</dd></div>}
            {trip.duration && <div><dt>Length</dt><dd>{trip.duration} {Number(trip.duration) === 1 ? "day" : "days"}</dd></div>}
            <div className="total"><dt>Total</dt><dd>{rupees(trip.totalPrice)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
};

export default TourBooking;

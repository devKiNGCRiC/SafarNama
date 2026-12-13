import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { http } from "../../config/api";
import { rupees } from "../../utils/money";
import TextField from "../../Components/common/TextField";
import "../Booking/booking.scss";

const digits = (text) => text.replace(/\D/g, "");
const asCardNumber = (text) => digits(text).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
const asExpiry = (text) => digits(text).slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");

const checkCard = (c) => ({
  ...(digits(c.number).length !== 16 && { number: "Enter the 16 digits on your card" }),
  ...(!c.name.trim() && { name: "Enter the name on your card" }),
  ...(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(c.expiry) && { expiry: "Use month and year, like 08/28" }),
  ...(!/^\d{3}$/.test(c.cvv) && { cvv: "Enter the 3 digits on the back" }),
});
const checkUpi = (c) => (/^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/.test(c.upi.trim()) ? {} : { upi: "Enter your UPI ID, like name@bank" });

// NOTE: no payment company is connected yet, so this page only records a payment. Booking stays
// switched off (config/features.js) until a real gateway takes the card details instead of us.
const Payment = () => {
  const { state: booking } = useLocation();
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const [form, setForm] = useState({ number: "", name: "", expiry: "", cvv: "", upi: "" });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);

  if (!booking?.bookingId || !booking?.amount) return <Navigate to="/tours" replace />;

  const field = (name, format = (v) => v) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => {
      const value = format(e.target.value);
      setForm((f) => ({ ...f, [name]: value }));
      setErrors((x) => ({ ...x, [name]: "", submit: "" }));
    },
  });

  const pay = async (e) => {
    e.preventDefault();
    if (paying) return;
    const found = method === "card" ? checkCard(form) : checkUpi(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setPaying(true);
    try {
      // the server takes the amount from the booking itself and confirms it once this is recorded
      await http.post("/api/v1/payment", {
        bookingId: booking.bookingId,
        paymentMethod: method,
        ...(method === "card"
          ? { name: form.name.trim(), cardNumber: form.number, expiryDate: form.expiry }
          : { upiId: form.upi.trim() }),
      });
      navigate("/thank-you", { state: booking, replace: true });
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || "The payment did not go through. Please try again." });
      setPaying(false);
    }
  };

  return (
    <div className="sn-wrap sn-page">
      <header className="sn-head">
        <h1>Payment</h1>
      </header>
      <div className="booking">
        <form onSubmit={pay} className="sn-panel sn-form" noValidate>
          <div className="sn-chips" role="group" aria-label="How to pay">
            <button type="button" className="sn-chip" aria-pressed={method === "upi"} onClick={() => setMethod("upi")}>
              UPI
            </button>
            <button type="button" className="sn-chip" aria-pressed={method === "card"} onClick={() => setMethod("card")}>
              Card
            </button>
          </div>
          {method === "upi" ? (
            <TextField label="UPI ID" autoCapitalize="none" placeholder="name@bank" {...field("upi")} />
          ) : (
            <>
              <TextField label="Card number" inputMode="numeric" autoComplete="cc-number" {...field("number", asCardNumber)} />
              <TextField label="Name on card" autoComplete="cc-name" {...field("name")} />
              <div className="row">
                <TextField label="Expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" {...field("expiry", asExpiry)} />
                <TextField label="CVV" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={3} {...field("cvv", digits)} />
              </div>
            </>
          )}
          {errors.submit && (
            <p className="sn-note bad" role="alert">
              {errors.submit}
            </p>
          )}
          <button type="submit" className="sn-btn" disabled={paying}>
            {paying ? "Paying…" : `Pay ${rupees(booking.amount)}`}
          </button>
        </form>
        <aside className="sn-panel">
          <h2>{booking.tourName}</h2>
          <dl className="booking-facts">
            <div className="total">
              <dt>Total</dt>
              <dd>{rupees(booking.amount)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
};

export default Payment;

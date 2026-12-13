import express from "express";
import rateLimit from "express-rate-limit";
import Subscriber from "../Models/subscriberModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function readEmail(body) {
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    throw new AppError("Please enter a valid email address", 400);
  }
  return email;
}

// POST /api/v1/newsletter { email } and POST /api/v1/newsletter/unsubscribe { email }
// Public, each rate limited per visitor.
export function createNewsletterRouter({ limit = { windowMs: 60 * 60 * 1000, max: 10 } } = {}) {
  const router = express.Router();

  const limiter = (message) =>
    rateLimit({
      ...limit,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message },
    });

  router.post(
    "/",
    limiter("Too many sign-ups. Please try again later."),
    catchAsync(async (req, res) => {
      const email = readEmail(req.body);

      // Upsert keeps this safe when two identical requests race
      const result = await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
      if (result.upsertedCount === 0) {
        return res.status(200).json({ success: true, message: "You are already subscribed. Thank you!" });
      }
      res.status(201).json({ success: true, message: "Thanks for subscribing!" });
    }),
  );

  // Same answer whether or not the address was on the list.
  router.post(
    "/unsubscribe",
    limiter("Too many requests. Please try again later."),
    catchAsync(async (req, res) => {
      await Subscriber.deleteOne({ email: readEmail(req.body) });
      res.status(200).json({ success: true, message: "Done. That address will not get our newsletter." });
    }),
  );

  return router;
}

export default createNewsletterRouter();

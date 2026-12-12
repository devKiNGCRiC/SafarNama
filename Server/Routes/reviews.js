import express from "express";
import {
  createDestinationReview,
  createReview,
  deleteReview,
  getAllReviews,
  getDestinationReviews,
  getTourReviews,
  updateReview,
} from "./../Controllers/reviewController.js";
import { verifyToken } from "../Middleware/authMiddleware.js";
import { createLimiters } from "../Middleware/safargramLimits.js";

const router = express.Router();
const { comment: writeLimit } = createLimiters();

// Get all reviews (homepage featured reviews)
router.get("/", getAllReviews);

// Destinations
router.get("/destination/:destinationId", getDestinationReviews);
router.post("/destination/:destinationId", verifyToken, writeLimit, createDestinationReview);

// Tours
router.get("/:tourId", getTourReviews);
router.post("/:tourId", verifyToken, writeLimit, createReview);

// Change or remove a review (either kind)
router.put("/:reviewId", verifyToken, writeLimit, updateReview);
router.delete("/:reviewId", verifyToken, deleteReview);

export default router;

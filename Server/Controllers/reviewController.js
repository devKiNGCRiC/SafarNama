import Tour from "../Models/TourModel.js";
import Destination from "../Models/destinationModel.js";
import Review from "../Models/ReviewModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";
import { assertObjectId } from "../utils/cursor.js";

const MAX_TEXT = 2000;

// The tour page used to send `comment`; everything else sends `reviewText`
function parseReview(body = {}) {
  const raw = body.reviewText ?? body.comment;
  const reviewText = typeof raw === "string" ? raw.trim() : "";
  const rating = Number(body.rating);

  if (!reviewText) throw new AppError("Review text is required", 400);
  if (reviewText.length > MAX_TEXT) {
    throw new AppError(`Review must be ${MAX_TEXT} characters or fewer`, 400);
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError("Please choose a rating from 1 to 5 stars", 400);
  }
  return { reviewText, rating };
}

// Tours and destinations are reviewed the same way; `label` is "tour" or "destination".
function makeHandlers(Model, label) {
  const param = `${label}Id`;
  const Label = label[0].toUpperCase() + label.slice(1);

  const list = catchAsync(async (req, res) => {
    const productId = assertObjectId(req.params[param], `${label} id`);
    const reviews = await Review.find({ productId }).sort({ createdAt: -1 }).lean();
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating: reviews.length ? total / reviews.length : 0,
      data: reviews,
    });
  });

  const create = catchAsync(async (req, res) => {
    const productId = assertObjectId(req.params[param], `${label} id`);
    const fields = parseReview(req.body);
    if (!(await Model.exists({ _id: productId }))) throw new AppError(`${Label} not found`, 404);

    const duplicate = () => new AppError(`You have already reviewed this ${label}`, 409);
    // One review per person (the unique index in ReviewModel backs this up)
    if (await Review.exists({ productId, user: req.user._id })) throw duplicate();

    let saved;
    try {
      // Reviewer name and target come from the token / URL, never from the body
      saved = await Review.create({
        ...fields,
        productId,
        productModel: Model.modelName,
        user: req.user._id,
        username: req.user.username,
      });
    } catch (error) {
      throw error.code === 11000 ? duplicate() : error;
    }
    await refreshStats(saved);
    res.status(200).json({ success: true, message: "Review submitted", data: saved });
  });

  return { list, create };
}

export const { list: getTourReviews, create: createReview } = makeHandlers(Tour, "tour");
export const { list: getDestinationReviews, create: createDestinationReview } = makeHandlers(
  Destination,
  "destination",
);

// Keeps the average and count stored on a destination in step with its reviews.
async function refreshStats({ productId, productModel }) {
  if (productModel !== "Destination") return;
  const [stats] = await Review.aggregate([
    { $match: { productId } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Destination.updateOne(
    { _id: productId },
    { $set: { reviewAverage: stats?.avg || 0, reviewCount: stats?.count || 0 } },
    { timestamps: false },
  );
}

async function loadReview(rawId) {
  const review = await Review.findById(assertObjectId(rawId, "review id"));
  if (!review) throw new AppError("Review not found", 404);
  return review;
}
const isAuthor = (review, user) => Boolean(review.user) && review.user.equals(user._id);

// Only the author may change their words; an admin can delete a review but not rewrite it.
export const updateReview = catchAsync(async (req, res) => {
  const review = await loadReview(req.params.reviewId);
  if (!isAuthor(review, req.user)) throw new AppError("You can only edit your own review", 403);
  review.set(parseReview(req.body));
  await review.save();
  await refreshStats(review);
  res.status(200).json({ success: true, message: "Review updated", data: review });
});

export const deleteReview = catchAsync(async (req, res) => {
  const review = await loadReview(req.params.reviewId);
  if (!isAuthor(review, req.user) && req.user.role !== "admin") {
    throw new AppError("You can only delete your own review", 403);
  }
  await review.deleteOne();
  await refreshStats(review);
  res.status(200).json({ success: true, message: "Review deleted" });
});

// Get all reviews (with optional limit for homepage)
export const getAllReviews = catchAsync(async (req, res) => {
  const limit = Math.max(0, parseInt(req.query.limit, 10) || 0);
  const [reviews, [totals]] = await Promise.all([
    Review.find().populate("productId", "name").sort({ createdAt: -1 }).limit(limit),
    Review.aggregate([{ $group: { _id: null, count: { $sum: 1 }, avg: { $avg: "$rating" } } }]),
  ]);
  res.status(200).json({
    success: true,
    count: reviews.length,
    totalReviews: totals?.count || 0,
    averageRating: totals?.avg || 0,
    data: reviews,
  });
});

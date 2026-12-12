import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Types.ObjectId,
      refPath: "productModel",
    },
    // What was reviewed. Reviews saved before destinations could be reviewed are all of tours.
    productModel: {
      type: String,
      enum: ["Tour", "Destination"],
      default: "Tour",
    },
    // Who wrote it. Older reviews only have a username.
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    username: {
      type: String,
      required: true,
    },
    reviewText: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
      default: 0,
    },
  },
  { timestamps: true }
);

// One review per person per tour or destination, enforced by the database so two quick requests cannot
// both get in. Old reviews without a user are left out of the rule.
reviewSchema.index(
  { productId: 1, user: 1 },
  { unique: true, partialFilterExpression: { user: { $exists: true } } }
);

export default mongoose.model("Review", reviewSchema);

import mongoose from "mongoose";

// "Someone liked / commented on your post", "someone followed you", "someone replied to your
// forum thread" and "an event you registered for was changed or cancelled".
// Chat messages are NOT notifications: chat has its own unread badge.
const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["like", "comment", "follow", "reply", "event"], required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: "SafarPost" },
    comment: { type: mongoose.Schema.Types.ObjectId, ref: "SafarComment" },
    thread: { type: mongoose.Schema.Types.ObjectId, ref: "ForumThread" },
    reply: { type: mongoose.Schema.Types.ObjectId, ref: "ForumReply" },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
    text: { type: String, maxlength: 120 }, // comment / reply snippet, or what happened to the event
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ recipient: 1, _id: -1 });
// One notification per person per post (likes) and per follower (follows): toggling
// like/follow repeatedly can never flood someone's list.
notificationSchema.index(
  { recipient: 1, actor: 1, type: 1, post: 1 },
  { unique: true, partialFilterExpression: { type: "like" } },
);
notificationSchema.index(
  { recipient: 1, actor: 1 },
  { unique: true, partialFilterExpression: { type: "follow" } },
);

export default mongoose.model("Notification", notificationSchema);

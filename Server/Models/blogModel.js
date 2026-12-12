import Mongoose from "mongoose";

const blogSchema = new Mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide a title"],
    },
    description: {
      type: String,
      required: [true, "Please provide a description"],
    },
    excerpt: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      required: [true, "Please provide an image"],
    },
    category: {
      type: String,
      default: "Travel",
    },
    tags: {
      type: [String],
      default: [],
    },
    user: {
      type: Mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide a user"],
    },
    // createdAt:{
    //     type:Date,
    //     default:Date.now
    // },
    // comments:[{
    //     type:Mongoose.Schema.Types.ObjectId,
    //     ref:"Comment"
    // }],
    // Who liked it. Left out of every query unless asked for, so it never reaches a client.
    likes: {
      type: [{ type: Mongoose.Schema.Types.ObjectId, ref: "User" }],
      select: false,
    },
  },
  { timestamps: true },
);

const blogModel = Mongoose.model("Blog", blogSchema);
export default blogModel;

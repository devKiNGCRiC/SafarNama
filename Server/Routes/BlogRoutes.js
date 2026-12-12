import express from "express";
import {
  createBlogController,
  deleteBlogController,
  getAllBlogsController,
  getBlogByIdController,
  updateBlogController,
  userBlogController,
  uploadBlogImageController,
  likeBlogController,
  unlikeBlogController,
} from "../Controllers/BlogController.js";
import { upload } from "../Middleware/uploadMiddleware.js";
import { optionalAuth, verifyToken } from "../Middleware/authMiddleware.js";
import { createLimiters } from "../Middleware/safargramLimits.js";

const router = express.Router();
const { reaction: likeLimit } = createLimiters();

// Public reads (a valid login only adds "likedByMe")
router.get("/all-blog", getAllBlogsController);
router.get("/get-blog/:id", optionalAuth, getBlogByIdController);
router.get("/user-blog/:id", userBlogController);

// Writes require a logged-in user; ownership is checked in the controller
router.post(
  "/upload-blog-image",
  verifyToken,
  upload.single("image"),
  uploadBlogImageController,
);
router.post("/create-blog", verifyToken, createBlogController);
router.put("/update-blog/:id", verifyToken, updateBlogController);
router.delete("/delete-blog/:id", verifyToken, deleteBlogController);
router.post("/:id/like", verifyToken, likeLimit, likeBlogController);
router.delete("/:id/like", verifyToken, likeLimit, unlikeBlogController);

export default router;

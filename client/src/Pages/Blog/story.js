import { http } from "../../config/api";

export const CATEGORIES = ["Travel", "Adventure", "Culture", "Food", "Tips", "Nature", "Photography", "Budget Travel"];

export const storyDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export const readMinutes = (text) => Math.max(1, Math.ceil((text || "").trim().split(/\s+/).length / 200));

// "a, b,, a" -> ["a", "b"]; ten at most
export const parseTags = (text) => [...new Set(text.split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 10);

export const getStories = () => http.get("/api/v1/blog/all-blog").then((r) => r.data.blogs || []);
export const getStoriesBy = (userId) => http.get(`/api/v1/blog/user-blog/${userId}`).then((r) => r.data.userBlog?.blogs || []);
export const getStory = (id) => http.get(`/api/v1/blog/get-blog/${id}`).then((r) => r.data.blog);
export const deleteStory = (id) => http.delete(`/api/v1/blog/delete-blog/${id}`);
export const uploadCover = (file) => {
  const body = new FormData();
  body.append("image", file);
  return http.post("/api/v1/blog/upload-blog-image", body, { timeout: 60000 }).then((r) => r.data.imageUrl);
};
export const saveStory = (id, fields) =>
  id ? http.put(`/api/v1/blog/update-blog/${id}`, fields) : http.post("/api/v1/blog/create-blog", fields);

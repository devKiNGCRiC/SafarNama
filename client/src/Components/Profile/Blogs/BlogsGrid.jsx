import React from "react";
import { Link } from "react-router-dom";
import BlogCard from "../../BlogCard/BlogCard";
import "../../../Pages/Blog/story.scss";

// The person's stories, newest first. The server sends _id, title, excerpt, image, category and createdAt.
const BlogsGrid = ({ blogs = [], isOwnProfile = false }) =>
  blogs.length === 0 ? (
    <div className="sn-state">
      <h3>No stories yet</h3>
      {isOwnProfile && (
        <Link to="/create-blog" className="sn-btn">
          Write a story
        </Link>
      )}
    </div>
  ) : (
    <div className="sn-grid">
      {blogs.map((blog) => (
        <BlogCard key={blog._id} blog={blog} compact />
      ))}
    </div>
  );

export default BlogsGrid;

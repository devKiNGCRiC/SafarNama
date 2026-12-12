import { http } from '../config/api';
// Get all reviews with optional limit
export const getAllReviews = (limit) => {
  const params = limit ? { limit } : {};
  return http.get("/api/v1/review", { params });
};


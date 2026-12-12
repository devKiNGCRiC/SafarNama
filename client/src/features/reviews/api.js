import { http } from "../../config/api";

const BASE = "/api/v1/review";
const body = (r) => r.data;
// kind: "tour" | "destination"
const listUrl = (kind, id) => (kind === "destination" ? `${BASE}/destination/${id}` : `${BASE}/${id}`);

export const getReviews = (kind, id) => http.get(listUrl(kind, id)).then(body);
export const createReview = (kind, id, review) => http.post(listUrl(kind, id), review).then(body);
export const updateReview = (reviewId, review) => http.put(`${BASE}/${reviewId}`, review).then(body);
export const deleteReview = (reviewId) => http.delete(`${BASE}/${reviewId}`).then(body);

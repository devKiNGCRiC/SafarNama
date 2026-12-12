import Express from "express";
import { verifyToken, isSelfOrAdmin, isAdmin } from "../Middleware/authMiddleware.js";
import {
  deleteUser,
  getUser,
  updateUser,
} from "../Controllers/UserController.js";

const router = Express.Router();

// Following/unfollowing lives in /api/v1/profile (follow/:userId) - the User
// schema has no followers/following fields, so the old endpoints here could
// never work.
// (The admin user list, with paging and search, is /api/v1/admin/users.)
// The full account record (email, last login, preferences) is private: only its owner or an
// admin may read it. Other people's public details come from /api/v1/profile/:username.
router.get("/:id", verifyToken, isSelfOrAdmin("id"), getUser);
router.put("/:id", verifyToken, isSelfOrAdmin("id"), updateUser);
// Permanent deletion is an admin tool. People close their own account through
// POST /api/v1/settings/deactivate, which asks for their password.
router.delete("/:id", verifyToken, isAdmin, deleteUser);

export default router;

import UserModel from "../Models/userModel.js";
import { normalizeWebUrl } from "../utils/safeUrl.js";

// Fields that must never be sent to a client
const SENSITIVE_FIELDS =
  "-password -passwordResetToken -passwordResetExpires -emailVerificationToken -emailVerificationExpires -loginAttempts -lockUntil -passwordChangedAt";

// Fields a user may change on their own account, each with the same rule signup uses.
// Anything else in the request body (role, active, accountStatus, password, ...) is ignored.
const UPDATABLE_FIELDS = {
  firstName: (v) => v.trim().length >= 2 && v.trim().length <= 50,
  lastName: (v) => v.trim().length >= 2 && v.trim().length <= 50,
  username: (v) => /^[a-zA-Z0-9_]{3,20}$/.test(v),
  avatar: (v) => v === "" || normalizeWebUrl(v, { maxLength: 500 }) !== null,
};

//get a User
export const getUser = async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id).select(
      SENSITIVE_FIELDS,
    );
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User does not exist" });
    }
    res.status(200).json(user);
  } catch (error) {
    // An invalid ObjectId lands here as well
    res.status(400).json({ success: false, message: "Invalid user id" });
  }
};

//Update a User (self or admin - enforced in the route)
export const updateUser = async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // A password change needs the current password, so it only happens through
    // PUT /api/v1/settings/password. Here it would let a stolen token take the account over.
    if (req.body.password !== undefined) {
      return res.status(400).json({
        success: false,
        message: "Change your password from Settings, where your current password is asked for",
      });
    }

    for (const [field, isValid] of Object.entries(UPDATABLE_FIELDS)) {
      const value = req.body[field];
      if (value === undefined) continue;
      if (typeof value !== "string" || !isValid(value)) {
        return res
          .status(400)
          .json({ success: false, message: `Invalid ${field}` });
      }
      user[field] = field === "avatar" && value ? normalizeWebUrl(value, { maxLength: 500 }) : value.trim();
    }

    await user.save();

    const safeUser = await UserModel.findById(user._id).select(
      SENSITIVE_FIELDS,
    );
    res.status(200).json({ success: true, user: safeUser });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "Username already taken" });
    }
    console.error("updateUser error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to update the user" });
  }
};

//Delete user (self or admin - enforced in the route)
export const deleteUser = async (req, res) => {
  try {
    await UserModel.findByIdAndDelete(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("deleteUser error:", error);
    res.status(500).json({ success: false, message: "Failed to delete user" });
  }
};

// The logged-in user's id from the auth state (older logins stored `id`, newer ones `_id`).
export const currentUserId = (auth) =>
  auth?.user?._id || auth?.user?.id || localStorage.getItem("userId") || null;

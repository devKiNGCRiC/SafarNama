import React from "react";

// A round portrait with a gold ring; the first letter of the name when there is no photo.
const Avatar = ({ user, size = 44 }) => {
  const style = { width: size, height: size, fontSize: size * 0.44 };
  return user?.avatar ? (
    <img className="sn-avatar" src={user.avatar} alt="" style={style} />
  ) : (
    <span className="sn-avatar" style={style} aria-hidden="true">
      {(user?.username || "?")[0].toUpperCase()}
    </span>
  );
};

export default Avatar;

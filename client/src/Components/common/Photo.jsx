import React, { useState } from "react";
import { Mountain } from "lucide-react";

// An image with a painted placeholder while it loads (many come from other, slower websites),
// and a quiet one when it is missing or fails to load.
const Photo = ({ src, alt = "", className = "", ...rest }) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (!src || failed) {
    return (
      <span className={`sn-nophoto ${className}`} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <Mountain size={40} strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`${className} ${loaded ? "" : "sn-loading"}`.trim() || undefined}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
};

export default Photo;

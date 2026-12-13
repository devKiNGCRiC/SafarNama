import React, { useState } from "react";
import { Mountain } from "lucide-react";

// An image that falls back to a quiet placeholder when it is missing or fails to load.
const Photo = ({ src, alt = "", className = "", ...rest }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className={`sn-nophoto ${className}`} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <Mountain size={40} strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} {...rest} />;
};

export default Photo;

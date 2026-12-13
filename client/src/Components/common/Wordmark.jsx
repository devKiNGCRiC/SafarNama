import React from "react";

// The SafarNama wordmark (colours and typeface from docs/DESIGN.md). Use it on pine or photos.
const Wordmark = ({ className = "", style }) => (
  <span className={`sn-wordmark ${className}`} style={style}>
    <span className="safar">Safar</span>
    <span className="nama">Nama</span>
  </span>
);

export default Wordmark;

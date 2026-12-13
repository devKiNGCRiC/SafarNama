import React from "react";

// The SafarNama wordmark (colours and typeface from docs/DESIGN.md). Reads on any ground thanks to its painted outline.
const Wordmark = ({ className = "", style }) => (
  <span className={`sn-wordmark ${className}`} style={style}>
    <span className="safar">Safar</span>
    <span className="nama">Nama</span>
  </span>
);

export default Wordmark;

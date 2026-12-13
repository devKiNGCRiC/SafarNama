import React from "react";

const ErrorMessage = ({ message, onRetry }) => (
  <div className="sn-wrap sn-page">
    <div className="sn-state" role="alert">
      <h1>That did not load</h1>
      <p>{message || "Check your connection and try again."}</p>
      {onRetry && (
        <button type="button" className="sn-btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  </div>
);

export default ErrorMessage;

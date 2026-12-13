import React from "react";
import { Link, useLocation } from "react-router-dom";

class Boundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="sn-wrap sn-page">
        <div className="sn-state" role="alert">
          <h1>This page stopped working</h1>
          <p>The rest of the site is fine. Reload the page, or go somewhere else and come back.</p>
          <button type="button" className="sn-btn" onClick={() => window.location.reload()}>
            Reload the page
          </button>
          <Link to="/home" className="sn-link">
            Go to the home page
          </Link>
        </div>
      </div>
    );
  }
}

// One page crashing must not blank the whole app. Keyed by path so moving to another
// page clears the error automatically.
const RoutedErrorBoundary = ({ children }) => {
  const { pathname } = useLocation();
  return <Boundary key={pathname}>{children}</Boundary>;
};

export default RoutedErrorBoundary;

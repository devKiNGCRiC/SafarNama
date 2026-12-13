import React, { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import BottomNav from "../BottomNav/BottomNav";
import Loader from "../Loader/Loader";
import RoutedErrorBoundary from "../Routing/RoutedErrorBoundary";

// Full-screen tools where a footer would only get in the way
const NO_FOOTER = [/^\/chat/, /^\/map/];

// The frame around every page: navbar, the page, footer, and the phone tab bar.
// Pages render only their own content.
const Layout = () => {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="sn-skip">
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <RoutedErrorBoundary>
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </RoutedErrorBoundary>
      </main>
      {!NO_FOOTER.some((rule) => rule.test(pathname)) && <Footer />}
      <BottomNav />
    </>
  );
};

export default Layout;

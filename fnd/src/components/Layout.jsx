import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const HIDE_NAVBAR_PATHS = ["/signin", "/signup"]; // add more as needed

const Layout = () => {
  const location = useLocation();
  const showNavbar = !HIDE_NAVBAR_PATHS.includes(location.pathname);

  return (
    <div className="app-layout">
      {showNavbar ? <Navbar /> : null}
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;



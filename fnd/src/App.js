import React, { Suspense, useEffect, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import subscriptionService from "./services/subscriptionService";
import authService from "./services/authService";
import AdminRoute from "./components/AdminRoute";
import TranslateBox from "./components/TranslateBox"; 

const HomePage = lazy(() => import("./pages/Home"));
const Quiz = lazy(() => import("./components/Quiz"));
const Membership = lazy(() => import("./pages/Membership"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const AdminNewsletterPreview = lazy(() => import("./pages/AdminNewsletterPreview"));
const ContactForm = lazy(() => import("./components/ContactForm"));
const SignUp = lazy(() => import("./pages/SignUp"));
const SignIn = lazy(() => import("./pages/SignIn"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const FactCheck = lazy(() => import("./components/FactCheck"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Wrapper to handle conditional rendering of TranslateBox
const AppContent = () => {
  const location = useLocation();

  // Hide translator on these paths
  const hideOnPages = ["/signin", "/signup", "/admin", "/admin/newsletter-preview"];

  useEffect(() => {
    console.log("Initializing FND subscription system...");
    subscriptionService.scheduleDailyUpdates();
  }, []);

  return (
    <>
      <ScrollToTop />
      <ErrorBoundary>
        <Suspense fallback={<div style={{ padding: 24 }}>Loading...</div>}>
          <Routes>
            {/* Layout routes (with Navbar and Footer) */}
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="quiz" element={<Quiz />} />
              <Route path="fact-check" element={<FactCheck />} />
              <Route path="membership" element={<Membership />} />
              <Route path="contact" element={<ContactForm />} />
              <Route path="signup" element={<SignUp />} />
              <Route path="signin" element={<SignIn />} />
              <Route path="dashboard" element={<Dashboard />} />
            </Route>

            {/* Admin Routes (protected) */}
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminPanel />
                </AdminRoute>
              }
            />
            <Route
              path="admin/newsletter-preview"
              element={
                <AdminRoute>
                  <AdminNewsletterPreview />
                </AdminRoute>
              }
            />

            {/* 404 Page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>

      {/* ✅ Translator Box (visible everywhere except restricted routes) */}
      {!hideOnPages.some((path) => location.pathname.startsWith(path)) && <TranslateBox />}
    </>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;

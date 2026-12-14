import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getToken } from "./api";

import PortfolioPage from "./pages/PortfolioPage.jsx";
import AdminLoginPage from "./pages/AdminLoginPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import ProjectDetailsPage from "./pages/ProjectDetailsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ScrollToTop from "./components/ScrollToTop";

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/admin/login" replace />;
}

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAdmin = pathname.startsWith("/admin");
    const isProject = pathname.startsWith("/projects/");

    document.title = isAdmin
      ? "Admin — Marwan Portfolio"
      : isProject
        ? "Project Case Study — Marwan Portfolio"
        : "Marwan — Junior Full Stack Web Developer";

    let robots = document.querySelector('meta[name="robots"]');

    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }

    robots.content = isAdmin ? "noindex, nofollow" : "index, follow";
  }, [pathname]);

  return null;
}

function PageFrame({ children }) {
  const { pathname } = useLocation();

  return (
    <div className="page-transition" key={pathname}>
      {children}
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <RouteMetadata />

      <PageFrame>
        <Routes>
          <Route path="/" element={<PortfolioPage />} />

          <Route path="/projects/:slug" element={<ProjectDetailsPage />} />

          <Route path="/admin/login" element={<AdminLoginPage />} />

          <Route
            path="/admin"
            element={
              <Protected>
                <AdminDashboardPage />
              </Protected>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageFrame>
    </>
  );
}

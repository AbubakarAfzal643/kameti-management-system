import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PaymentCollection from "./pages/PaymentCollection.jsx";
import Members from "./pages/Members.jsx";
import Payouts from "./pages/Payouts.jsx";
import History from "./pages/History.jsx";
import Settings from "./pages/Settings.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import Snowfall from "./components/Snowfall.jsx";

function LegacyRedirect({ subpath = "dashboard" }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const targetRole = role === "admin" ? "admin" : "member";
  return <Navigate to={`/${targetRole}/${subpath}`} replace />;
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let animationFrame = 0;

    function animateGlow() {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      document.documentElement.style.setProperty("--cursor-x", `${currentX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${currentY}px`);

      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        animationFrame = window.requestAnimationFrame(animateGlow);
      } else {
        animationFrame = 0;
      }
    }

    function handlePointerMove(event) {
      if (event.pointerType === "touch") return;

      targetX = event.clientX;
      targetY = event.clientY;
      if (!animationFrame) animationFrame = window.requestAnimationFrame(animateGlow);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      document.documentElement.style.removeProperty("--cursor-x");
      document.documentElement.style.removeProperty("--cursor-y");
    };
  }, []);

  return (
    <>
      <Snowfall />
      <div className="app-content">
        <Routes>
          {/* ── Public Routes ── */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* ── Protected Admin Routes ── */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<Layout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="collection" element={<PaymentCollection />} />
              <Route path="members" element={<Members />} />
              <Route path="contributions" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="payouts" element={<Payouts />} />
              <Route path="history" element={<History />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>

          {/* ── Protected Member Routes ── */}
          <Route element={<ProtectedRoute allowedRoles={["member"]} />}>
            <Route path="/member" element={<Layout />}>
              <Route index element={<Navigate to="/member/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="members" element={<Members />} />
              <Route path="contributions" element={<Navigate to="/member/dashboard" replace />} />
              <Route path="payouts" element={<Payouts />} />
              <Route path="history" element={<History />} />
              {/* Members trying to hit collection or settings get redirected to member dashboard */}
              <Route path="collection" element={<Navigate to="/member/dashboard" replace />} />
              <Route path="settings" element={<Navigate to="/member/dashboard" replace />} />
            </Route>
          </Route>

          {/* ── Legacy Path Redirects ── */}
          <Route path="/dashboard" element={<LegacyRedirect subpath="dashboard" />} />
          <Route path="/collection" element={<LegacyRedirect subpath="collection" />} />
          <Route path="/members" element={<LegacyRedirect subpath="members" />} />
          <Route path="/contributions" element={<LegacyRedirect subpath="dashboard" />} />
          <Route path="/payouts" element={<LegacyRedirect subpath="payouts" />} />
          <Route path="/history" element={<LegacyRedirect subpath="history" />} />
          <Route path="/settings" element={<LegacyRedirect subpath="settings" />} />

          {/* ── Catch-All ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

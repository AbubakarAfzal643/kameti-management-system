import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PaymentCollection from "./pages/PaymentCollection.jsx";
import Members from "./pages/Members.jsx";
import Contributions from "./pages/Contributions.jsx";
import Payouts from "./pages/Payouts.jsx";
import History from "./pages/History.jsx";
import Settings from "./pages/Settings.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function LegacyRedirect({ subpath = "dashboard" }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const targetRole = role === "admin" ? "admin" : "member";
  return <Navigate to={`/${targetRole}/${subpath}`} replace />;
}

export default function App() {
  return (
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
          <Route path="contributions" element={<Contributions />} />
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
          <Route path="contributions" element={<Contributions />} />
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
      <Route path="/contributions" element={<LegacyRedirect subpath="contributions" />} />
      <Route path="/payouts" element={<LegacyRedirect subpath="payouts" />} />
      <Route path="/history" element={<LegacyRedirect subpath="history" />} />
      <Route path="/settings" element={<LegacyRedirect subpath="settings" />} />

      {/* ── Catch-All ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

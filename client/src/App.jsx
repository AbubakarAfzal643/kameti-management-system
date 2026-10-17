import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Members from "./pages/Members.jsx";
import Contributions from "./pages/Contributions.jsx";
import Payouts from "./pages/Payouts.jsx";
import History from "./pages/History.jsx";
import Settings from "./pages/Settings.jsx";
import SplashLanding from "./components/SplashLanding.jsx";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && <SplashLanding onFinish={() => setShowSplash(false)} />}
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/members" element={<Members />} />
          <Route path="/contributions" element={<Contributions />} />
          <Route path="/payouts" element={<Payouts />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </>
  );
}

import React, { useCallback, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import DashboardContainer from "./pages/DashboardContainer";
import ChartsDashboard from "./pages/ChartsDashboard";
import PrivateRoute from "./routes/PrivateRoute";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import StartupSplash from "./components/StartupSplash";

function App() {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <StartupSplash onComplete={handleSplashComplete} />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/personal-budget"
        element={
          <PrivateRoute>
            <DashboardContainer />
          </PrivateRoute>
        }
      />

      <Route
        path="/recent-transactions"
        element={
          <PrivateRoute>
            <DashboardContainer />
          </PrivateRoute>
        }
      />

      <Route
        path="/financial-insights"
        element={
          <PrivateRoute>
            <ChartsDashboard />
          </PrivateRoute>
        }
      />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
    </Routes>
  );
}

export default App;
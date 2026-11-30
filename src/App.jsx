import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./components/MainLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Report from "./pages/Report";
import Features from "./pages/Feature";
import User from "./pages/User";
import Feedback from "./pages/Feedback";
import AuditLog from "./pages/AuditLog";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<Overview />} />
        <Route path="reports" element={<Report />} />
        <Route path="users" element={<User />} />
        <Route path="audit-logs" element={<AuditLog />} />
        <Route path="features" element={<Features />} />
        <Route path="feedbacks" element={<Feedback />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/overview" replace />} />
    </Routes>
  );
}

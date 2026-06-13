import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import RoleSelect from "./pages/RoleSelect.jsx";
import StudentLogin from "./pages/auth/StudentLogin.jsx";
import StudentRegister from "./pages/auth/StudentRegister.jsx";
import AdminLogin from "./pages/auth/AdminLogin.jsx";
import AdminRegister from "./pages/auth/AdminRegister.jsx";
import HelperLogin from "./pages/auth/HelperLogin.jsx";
import HelperRegister from "./pages/auth/HelperRegister.jsx";
import StudentLayout from "./layouts/StudentLayout.jsx";
import StudentDashboard from "./pages/student/Dashboard.jsx";
import NewComplaint from "./pages/student/NewComplaint.jsx";
import MyComplaints from "./pages/student/MyComplaints.jsx";
import StudentProfile from "./pages/student/Profile.jsx";
import StudentNotifications from "./pages/student/Notifications.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import AdminComplaints from "./pages/admin/Complaints.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import AdminAnalytics from "./pages/admin/Analytics.jsx";
import HelperLayout from "./layouts/HelperLayout.jsx";
import HelperDashboard from "./pages/helper/Dashboard.jsx";

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/roles" element={<RoleSelect />} />
        <Route path="/auth/student/login" element={<StudentLogin />} />
        <Route path="/auth/student/register" element={<StudentRegister />} />
        <Route path="/auth/admin/login" element={<AdminLogin />} />
        <Route path="/auth/admin/register" element={<AdminRegister />} />
        <Route path="/auth/helper/login" element={<HelperLogin />} />
        <Route path="/auth/helper/register" element={<HelperRegister />} />

        <Route
          path="/student"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
          <Route path="complaints/new" element={<NewComplaint />} />
          <Route path="complaints" element={<MyComplaints />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="notifications" element={<StudentNotifications />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="complaints" element={<AdminComplaints />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>

        <Route
          path="/helper"
          element={
            <ProtectedRoute role="HELPER">
              <HelperLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HelperDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  );
}

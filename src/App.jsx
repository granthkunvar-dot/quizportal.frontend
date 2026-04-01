import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import GlobalChat from "./components/GlobalChat";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import { useAuth } from "./context/AuthContext";

/* public pages */
import Home from "./pages/Home";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Quizzes from "./pages/Quizzes";
import Scores from "./pages/Scores";

/* dashboards */
/* dashboards */
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminQuizzes from "./pages/admin/AdminQuizzes";
import AdminQuestions from "./pages/admin/AdminQuestions";
import AdminSeasons from "./pages/admin/AdminSeasons";
import AdminLogs from "./pages/admin/AdminLogs";
import BulkCreateQuizPage from "./pages/admin/BulkCreateQuizPage";
import InstructorDashboard from "./pages/InstructorDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import QuizAttemptPage from "./pages/QuizAttemptPage";
import LeaderboardPage from "./pages/LeaderboardsPage";
import ProfilePage from "./pages/ProfilePage";
import QuizzesPage from "./pages/QuizzesPage";
import PublicProfilePage from "./pages/PublicProfilePage";

/* smarter home */
const HomePage = () => {
  const { loading, user } = useAuth();

  if (loading) return <div className="page-shell">Loading...</div>;

  // 🔥 Important: DO NOT auto-redirect
  // Show homepage even if logged in
  return <Home user={user} />;
};

/* login guard */
const GuestOnly = ({ children }) => {
  const { loading, user } = useAuth();

  if (loading) return <div className="page-shell">Loading...</div>;

  if (user) {
    if (user.role === "admin" || user.role === "super_admin") return <Navigate to="/admin" replace />;
    if (user.role === "instructor") return <Navigate to="/instructor" replace />;
    return <Navigate to="/student" replace />;
  }

  return children;
};

function App() {
  return (
    <>
      <Navbar />
      <GlobalChat />

      <Routes>
        {/* public */}
        <Route path="/" element={<HomePage />} />

        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />

        <Route
          path="/signup"
          element={
            <GuestOnly>
              <SignupPage />
            </GuestOnly>
          }
        />

        <Route path="/quizzes" element={<Quizzes />} />
        <Route path="/scores" element={<Scores />} />

        {/* dashboards */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="quizzes" element={<AdminQuizzes />} />
          <Route path="quizzes/bulk-create" element={<BulkCreateQuizPage />} />
          <Route path="questions" element={<AdminQuestions />} />
          <Route path="seasons" element={<AdminSeasons />} />
          <Route path="logs" element={<AdminLogs />} />
        </Route>

        <Route
          path="/instructor"
          element={
            <ProtectedRoute allowedRoles={["instructor", "admin"]}>
              <AppLayout>
                <InstructorDashboard />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={["student", "admin"]}>
              <AppLayout>
                <StudentDashboard />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/leaderboards"
          element={
            <ProtectedRoute allowedRoles={["student", "admin"]}>
              <AppLayout>
                <LeaderboardPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/profile"
          element={
            <ProtectedRoute allowedRoles={["student", "admin"]}>
              <AppLayout>
                <ProfilePage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/:displayName"
          element={
            <ProtectedRoute allowedRoles={["student", "instructor", "admin", "super_admin"]}>
              <AppLayout>
                <PublicProfilePage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/quizzes"
          element={
            <ProtectedRoute allowedRoles={["student", "admin"]}>
              <AppLayout>
                <QuizzesPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/quizzes/:quizId/attempt"
          element={
            <ProtectedRoute allowedRoles={["student", "admin"]}>
              <AppLayout>
                <QuizAttemptPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
import { Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import CoursesSidebar from "./components/CoursesSidebar.jsx";
import Courses from "./pages/Courses.jsx";
import StudentCourses from "./pages/StudentCourses.jsx";
import VedicCourses from "./pages/VedicCourses.jsx";
import ViewCourse from "./pages/ViewCourse.jsx";
import Player from "./pages/Player.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import PageNotFound from "./pages/PageNotFound.jsx";
import AdminRoute from "../assets/components/AdminRoute.jsx";

function LmsApp() {
  return (
    <CoursesSidebar>
      <Routes>
        <Route index element={<Courses />} />
        <Route path="youth" element={<StudentCourses />} />
        <Route path="vedic" element={<VedicCourses />} />
        <Route path="course/:courseId" element={<ViewCourse />} />
        <Route path="player" element={<Player />} />
        <Route path="player/:courseId" element={<Player />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        {/* Single unified login via Sadhna auth */}
        <Route
          path="login"
          element={<Navigate to="/login" state={{ from: "/lms/dashboard" }} replace />}
        />
        <Route path="register" element={<Navigate to="/join" replace />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </CoursesSidebar>
  );
}

export default LmsApp;

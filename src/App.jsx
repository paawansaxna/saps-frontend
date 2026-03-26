import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'

import LoginPage from './pages/auth/LoginPage.jsx'
import RegisterPage from './pages/auth/RegisterPage.jsx'

import StudentDashboard from './pages/student/StudentDashboard.jsx'
import StudyPlansPage from './pages/student/StudyPlansPage.jsx'
import SkillsPage from './pages/student/SkillsPage.jsx'
import ProjectsPage from './pages/student/ProjectsPage.jsx'
import AnalyticsPage from './pages/student/AnalyticsPage.jsx'

import FacultyDashboard from './pages/faculty/FacultyDashboard.jsx'
import PlacementDashboard from './pages/placement/PlacementDashboard.jsx'

export default function App() {
  const { user } = useAuth()

  const getDefaultRoute = () => {
    if (!user) return "/login"
    if (user.role === "student") return "/student"
    if (user.role === "faculty") return "/faculty"
    if (user.role === "placement") return "/placement"
    return "/login"
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Student */}
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/study-plans" element={<StudyPlansPage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
      </Route>

      {/* Faculty */}
      <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
        <Route path="/faculty" element={<FacultyDashboard />} />
      </Route>

      {/* Placement */}
      <Route element={<ProtectedRoute allowedRoles={['placement']} />}>
        <Route path="/placement" element={<PlacementDashboard />} />
      </Route>

      {/* Default */}
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
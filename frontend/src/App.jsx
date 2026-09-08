import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProjectDetailsPage from './pages/ProjectDetailsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProtectedRoute from './components/ProtectedRout.jsx';
import CreateProjectPage from './pages/CreateProjectPage.jsx';
import WorkspaceDetailsPage from './pages/WorkspaceDetailsPage.jsx';
import CreateWorkspacePage from './pages/CreateWorkspacePage.jsx';
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

function App() {
  return (
    
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      } />
      <Route path="/projects" element={
        <ProtectedRoute>
          <ProjectsPage />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      } />
      <Route
  path="/project-details/:projectId"
  element={
    <ProtectedRoute>
      <ProjectDetailsPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/forgot-password"
  element={<ForgotPasswordPage />}
/>

<Route
  path="/reset-password"
  element={<ResetPasswordPage />}
/>
<Route
  path="/workspaces/:workspaceId"
  element={<WorkspaceDetailsPage />}
/>
      <Route
  path="/projects/new"
  element={
    <ProtectedRoute>
      <CreateProjectPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/workspaces/new"
  element={
    <ProtectedRoute>
      <CreateWorkspacePage />
    </ProtectedRoute>
  }
/>
      <Route path="/error" element={<NotFoundPage/>}/>
    </Routes>
  );
}

export default App;

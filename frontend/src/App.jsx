import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import AskPage from './pages/AskPage';
import AlgorithmPage from './pages/AlgorithmPage';
import QuestionsPage from './pages/QuestionsPage';
import InterviewPage from './pages/InterviewPage';
import CodeEditorPage from './pages/CodeEditorPage';
import TestPlatformPage from './pages/TestPlatformPage';
import TestSessionPage from './pages/TestSessionPage';
import ConceptVisualizationPage from './pages/ConceptVisualizationPage';
import ProfilePage from './pages/ProfilePage';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', width: '100%', minHeight: '100vh', background: '#0f172a' }}>
        {isAuthenticated && <Sidebar />}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Routes>
            {/* Auth */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Main */}
            <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/knowledge" element={<ProtectedRoute><KnowledgeBasePage /></ProtectedRoute>} />
            <Route path="/ask"       element={<ProtectedRoute><AskPage /></ProtectedRoute>} />

            {/* Code */}
            <Route path="/code"       element={<ProtectedRoute><CodeEditorPage /></ProtectedRoute>} />
            <Route path="/algorithms" element={<ProtectedRoute><AlgorithmPage /></ProtectedRoute>} />
            <Route path="/questions"  element={<ProtectedRoute><QuestionsPage /></ProtectedRoute>} />
            <Route path="/interview"  element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />

            {/* ✨ NEW — Test Platform */}
            <Route path="/test"         element={<ProtectedRoute><TestPlatformPage /></ProtectedRoute>} />
            <Route path="/test/session" element={<ProtectedRoute><TestSessionPage /></ProtectedRoute>} />

            {/* ✨ NEW — Concept Visualizer */}
            <Route path="/visualizer" element={<ProtectedRoute><ConceptVisualizationPage /></ProtectedRoute>} />

            {/* ✨ NEW — User Profile */}
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;

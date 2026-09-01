import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { authAPI } from './api';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import ProjectsPage from './pages/ProjectsPage';
import TeamPage from './pages/TeamPage';
import AnnouncementsPage from './pages/AnnouncementsPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await authAPI.getCurrentUser();
          setUser(response.data);
          setIsAuthenticated(true);
        } catch (error) {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentWorkspaceId');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      {isAuthenticated ? (
        <div style={{ display: 'flex' }}>
          {/* Sidebar */}
          <nav style={{
            width: sidebarOpen ? '250px' : '250px',
            backgroundColor: '#1f2937',
            color: 'white',
            padding: '1.5rem 1rem',
            minHeight: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            zIndex: 1000,
            transition: 'width 0.3s ease'
          }}>
            <div style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#6366f1' }}>WorkNest</h1>
            </div>

            <ul style={{ listStyle: 'none', marginBottom: '2rem' }}>
              <li style={{ marginBottom: '1rem' }}>
                <a href="/dashboard" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.5rem', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#374151'} onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'transparent'}>
                  📊 Dashboard
                </a>
              </li>
              <li style={{ marginBottom: '1rem' }}>
                <a href="/tasks" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.5rem', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#374151'} onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'transparent'}>
                  ✓ Tasks
                </a>
              </li>
              <li style={{ marginBottom: '1rem' }}>
                <a href="/projects" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.5rem', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#374151'} onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'transparent'}>
                  📁 Projects
                </a>
              </li>
              <li style={{ marginBottom: '1rem' }}>
                <a href="/team" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.5rem', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#374151'} onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'transparent'}>
                  👥 Team
                </a>
              </li>
              <li style={{ marginBottom: '1rem' }}>
                <a href="/announcements" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.5rem', transition: 'all 0.3s' }} onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#374151'} onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'transparent'}>
                  📣 Announcements
                </a>
              </li>
            </ul>

            <div style={{ borderTop: '1px solid #374151', paddingTop: '1rem', marginTop: '2rem' }}>
              <div style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: '#9ca3af' }}>Logged in as</div>
              <div style={{ marginBottom: '1rem', fontWeight: 'bold' }}>{user?.name}</div>
              <button 
                onClick={handleLogout}
                style={{
                  width: '100%',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  padding: '0.75rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          </nav>

          {/* Main Content */}
          <div style={{ marginLeft: '250px', flex: 1, minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <Routes>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<LoginPage setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
          <Route path="/register" element={<RegisterPage setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      )}
    </Router>
  );
}

export default App;

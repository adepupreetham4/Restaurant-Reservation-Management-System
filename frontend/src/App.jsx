import React, { createContext, useState, useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { api, setToken, getToken } from './utils/api';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { LogOut, Utensils } from 'lucide-react';

export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.success) {
            setUser(res.user);
          } else {
            // Token expired or invalid
            setToken('');
          }
        } catch (err) {
          console.error('Failed to verify token:', err.message);
          setToken('');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.success) {
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, email, password, role) => {
    const res = await api.post('/auth/register', { name, email, password, role });
    if (res.success) {
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    setToken('');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading-box" style={{ minHeight: '100vh' }}>
        <div className="spinner"></div>
        <p>Gilded Fork is preparing your experience...</p>
      </div>
    );
  }

  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
    }
    return children;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      <Router>
        <div className="app-container">
          {user && (
            <header className="app-header">
              <Link to="/" className="logo">
                <Utensils size={24} /> Gilded Fork <span>Reservations</span>
              </Link>
              <div className="nav-links">
                <div className="nav-user-info">
                  <span className="user-tag">{user.role}</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>{user.name}</span>
                </div>
                <button onClick={logout} className="btn btn-secondary btn-text" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            </header>
          )}

          <Routes>
            <Route
              path="/login"
              element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Login />}
            />
            <Route
              path="/register"
              element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Register />}
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/"
              element={
                user ? (
                  <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;

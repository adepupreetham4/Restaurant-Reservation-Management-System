import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { Utensils, Mail, Lock, LogIn } from 'lucide-react';

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please fill in all fields');
    }
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        if (res.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err.message || 'Server error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <Utensils size={40} style={{ color: 'var(--color-primary)', marginBottom: '1rem' }} />
          <h2>Gilded Fork</h2>
          <p>Sign in to plan your dining experience</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                placeholder="john.doe@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Authenticating...' : (
              <>
                <LogIn size={18} /> Sign In
              </>
            )}
          </button>
        </form>

        <p className="auth-switch">
          New to Gilded Fork? <span onClick={() => navigate('/register')}>Reserve a seat now</span>
        </p>
        
        {/* Helper values to assist development */}
        <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid rgba(212,175,55,0.06)', borderRadius: '6px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.1)' }}>
          <p style={{ color: 'var(--color-primary)', fontWeight: 'bold', marginBottom: '0.25rem' }}>Demo Admin Login Credentials:</p>
          <p>Email: <span style={{ color: 'white' }}>admin@restaurant.com</span></p>
          <p>Password: <span style={{ color: 'white' }}>adminpassword123</span></p>
        </div>
      </div>
    </div>
  );
}

export default Login;

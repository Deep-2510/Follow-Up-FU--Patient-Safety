import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Added Link import
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Demo credentials
  const handleDemoLogin = (role) => {
    const credentials = {
      admin: { email: 'admin@smartfu.com', password: 'admin123' },
      analyst: { email: 'analyst@company.com', password: 'analyst123' },
      hcp: { email: 'doctor@hospital.com', password: 'doctor123' }
    };
    
    setEmail(credentials[role].email);
    setPassword(credentials[role].password);
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-hero">
          <div className="logo">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h1>SmartFU PV</h1>
          </div>
          <h2>Intelligent Follow-up Management</h2>
          <p>Streamline pharmacovigilance follow-ups with AI-powered risk assessment and global compliance.</p>
          
          <div className="features">
            <div className="feature">
              <span>🔒</span>
              <div>
                <h4>Secure & Compliant</h4>
                <p>GDPR & HIPAA compliant data handling</p>
              </div>
            </div>
            <div className="feature">
              <span>🤖</span>
              <div>
                <h4>AI-Powered</h4>
                <p>Intelligent risk scoring and prioritization</p>
              </div>
            </div>
            <div className="feature">
              <span>🌍</span>
              <div>
                <h4>Global Reach</h4>
                <p>Multi-language and regional support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-container">
          <div className="form-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="error-message">
                <span>⚠️</span> {error}
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            <div className="demo-credentials">
              <p>Try demo accounts:</p>
              <div className="demo-buttons">
                <button 
                  type="button" 
                  className="demo-btn admin"
                  onClick={() => handleDemoLogin('admin')}
                >
                  Admin
                </button>
                <button 
                  type="button" 
                  className="demo-btn analyst"
                  onClick={() => handleDemoLogin('analyst')}
                >
                  Analyst
                </button>
                <button 
                  type="button" 
                  className="demo-btn hcp"
                  onClick={() => handleDemoLogin('hcp')}
                >
                  HCP
                </button>
              </div>
            </div>

            <div className="form-footer">
              <a href="#" className="forgot-link">Forgot password?</a>
              <div className="register-link">
                <p>Don't have an account? <Link to="/register">Create one now</Link></p>
              </div>
            </div>
          </form>

          <div className="security-notice">
            <span>🔒</span>
            <p>Your data is protected with 256-bit encryption and compliant with global pharmacovigilance regulations.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
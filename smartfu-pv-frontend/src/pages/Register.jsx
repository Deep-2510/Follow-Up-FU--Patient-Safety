import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'analyst',
    region: 'us',
    organization: '',
    phone: '',
    specialty: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [registeredUser, setRegisteredUser] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.organization.trim()) newErrors.organization = 'Organization is required';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      // Check if user already exists
      const users = JSON.parse(localStorage.getItem('smartfu_users') || '[]');
      const userExists = users.some(user => user.email === formData.email);
      
      if (userExists) {
        setErrors({ email: 'User with this email already exists' });
        setLoading(false);
        return;
      }

      // Create new user
      const newUser = {
        id: Date.now(),
        name: formData.name,
        email: formData.email,
        password: formData.password, // In production, this should be hashed
        role: formData.role,
        region: formData.region,
        organization: formData.organization,
        phone: formData.phone,
        specialty: formData.specialty,
        createdAt: new Date().toISOString(),
        status: 'active',
        verificationStatus: 'pending',
        lastLogin: null
      };

      // Save to localStorage
      users.push(newUser);
      localStorage.setItem('smartfu_users', JSON.stringify(users));

      // Also create user profile in localStorage for immediate login
      const userProfile = {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
        region: newUser.region,
        organization: newUser.organization,
        specialty: newUser.specialty
      };

      // Auto-login after registration
      const token = btoa(`${newUser.email}:${Date.now()}`);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userProfile));

      setRegisteredUser(userProfile);
      setSuccess(true);

      // Auto redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ submit: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (role) => {
    const demoData = {
      admin: {
        name: 'Admin User',
        email: 'admin@smartfu.com',
        password: 'admin123',
        confirmPassword: 'admin123',
        role: 'admin',
        region: 'global',
        organization: 'SmartFU Pharmaceuticals',
        phone: '+1-555-123-4567',
        specialty: 'Pharmacovigilance Management'
      },
      analyst: {
        name: 'Safety Analyst',
        email: 'analyst@company.com',
        password: 'analyst123',
        confirmPassword: 'analyst123',
        role: 'analyst',
        region: 'us',
        organization: 'PharmaCorp Inc.',
        phone: '+1-555-987-6543',
        specialty: 'Drug Safety Monitoring'
      },
      hcp: {
        name: 'Dr. Sarah Johnson',
        email: 'doctor@hospital.com',
        password: 'doctor123',
        confirmPassword: 'doctor123',
        role: 'hcp',
        region: 'eu',
        organization: 'Metropolitan Hospital',
        phone: '+44-20-7123-4567',
        specialty: 'Cardiology'
      }
    };

    setFormData(demoData[role]);
  };

  const handleAutoLogin = () => {
    if (registeredUser) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="register-container">
      <div className="register-left">
        <div className="register-hero">
          <div className="logo">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h1>TrustFU PV</h1>
          </div>
          <h2>Join the Future of Patient Safety</h2>
          <p>Register for our AI-powered pharmacovigilance platform with cutting-edge features:</p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h4>Trust-Verified Links</h4>
              <p>Digitally verifiable follow-up links to combat scams</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h4>Smart Question Engine</h4>
              <p>AI reduces follow-up fatigue by asking only what's needed</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🌍</div>
              <h4>Region-Aware Compliance</h4>
              <p>Automatic adaptation to local regulations</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h4>One-Click Narratives</h4>
              <p>Generate MedDRA-ready narratives automatically</p>
            </div>
          </div>
          
          <div className="security-badge">
            <span>🔐</span>
            <div>
              <h4>Enterprise-Grade Security</h4>
              <p>GDPR, HIPAA, 21 CFR Part 11 compliant</p>
            </div>
          </div>
        </div>
      </div>

      <div className="register-right">
        <div className="register-form-container">
          {success ? (
            <div className="success-state">
              <div className="success-icon">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.709 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke="#00B894" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 4L12 14.01L9 11.01" stroke="#00B894" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2>Registration Successful!</h2>
              <p>Your account has been created successfully.</p>
              
              {registeredUser && (
                <div className="user-summary">
                  <h4>Account Details:</h4>
                  <p><strong>Name:</strong> {registeredUser.name}</p>
                  <p><strong>Email:</strong> {registeredUser.email}</p>
                  <p><strong>Role:</strong> {registeredUser.role}</p>
                  <p><strong>Organization:</strong> {registeredUser.organization}</p>
                </div>
              )}
              
              <p className="verification-note">
                ⚡ <strong>You have been automatically logged in.</strong> Redirecting to dashboard...
              </p>
              
              <div className="success-actions">
                <button onClick={handleAutoLogin} className="go-to-dashboard">
                  Go to Dashboard Now
                </button>
                <Link to="/login" className="back-to-login">
                  Back to Login
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="form-header">
                <h2>Create Account</h2>
                <p>Join TrustFU PV to access advanced pharmacovigilance tools</p>
              </div>

              <form onSubmit={handleSubmit} className="register-form">
                {errors.submit && (
                  <div className="error-message">
                    <span>⚠️</span> {errors.submit}
                  </div>
                )}

                <div className="form-section">
                  <h3>Personal Information</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className={errors.name ? 'error' : ''}
                      />
                      {errors.name && <span className="error-text">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        className={errors.email ? 'error' : ''}
                      />
                      {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>

                    <div className="form-group">
                      <label>Specialty / Role</label>
                      <input
                        type="text"
                        name="specialty"
                        value={formData.specialty}
                        onChange={handleChange}
                        placeholder="e.g., Pharmacovigilance, Cardiology"
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Organization Details</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Organization *</label>
                      <input
                        type="text"
                        name="organization"
                        value={formData.organization}
                        onChange={handleChange}
                        placeholder="Company or Hospital name"
                        className={errors.organization ? 'error' : ''}
                      />
                      {errors.organization && <span className="error-text">{errors.organization}</span>}
                    </div>

                    <div className="form-group">
                      <label>Region *</label>
                      <select
                        name="region"
                        value={formData.region}
                        onChange={handleChange}
                      >
                        <option value="us">United States</option>
                        <option value="eu">European Union</option>
                        <option value="uk">United Kingdom</option>
                        <option value="ca">Canada</option>
                        <option value="au">Australia</option>
                        <option value="jp">Japan</option>
                        <option value="in">India</option>
                        <option value="global">Global</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>User Role *</label>
                      <select
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="analyst">Safety Analyst</option>
                        <option value="hcp">Healthcare Professional</option>
                        <option value="admin">Administrator</option>
                        <option value="manager">PV Manager</option>
                        <option value="patient">Patient</option>
                      </select>
                      <small className="role-description">
                        {formData.role === 'analyst' && 'For pharmacovigilance professionals'}
                        {formData.role === 'hcp' && 'For doctors, nurses, and healthcare providers'}
                        {formData.role === 'admin' && 'For system administrators'}
                        {formData.role === 'manager' && 'For team leads and managers'}
                        {formData.role === 'patient' && 'For patients reporting adverse events'}
                      </small>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Security</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Password *</label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Minimum 8 characters"
                        className={errors.password ? 'error' : ''}
                      />
                      {errors.password && <span className="error-text">{errors.password}</span>}
                      <div className="password-strength">
                        <div className={`strength-bar ${formData.password.length >= 8 ? 'strong' : 'weak'}`}></div>
                        <span className="strength-text">
                          {formData.password.length >= 8 ? 'Strong password' : 'Weak password'}
                        </span>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Confirm Password *</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Re-enter your password"
                        className={errors.confirmPassword ? 'error' : ''}
                      />
                      {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                    </div>
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="register-btn" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="loading-spinner"></span>
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </div>

                <div className="demo-section">
                  <p className="demo-label">Quick Registration (Demo):</p>
                  <div className="demo-buttons">
                    <button 
                      type="button" 
                      className="demo-btn admin"
                      onClick={() => handleDemoFill('admin')}
                    >
                      Admin User
                    </button>
                    <button 
                      type="button" 
                      className="demo-btn analyst"
                      onClick={() => handleDemoFill('analyst')}
                    >
                      Safety Analyst
                    </button>
                    <button 
                      type="button" 
                      className="demo-btn hcp"
                      onClick={() => handleDemoFill('hcp')}
                    >
                      Healthcare Professional
                    </button>
                  </div>
                </div>

                <div className="form-footer">
                  <p className="login-link">
                    Already have an account? <Link to="/login">Sign in</Link>
                  </p>
                  <p className="terms-agreement">
                    By creating an account, you agree to our 
                    <a href="#"> Terms of Service</a> and 
                    <a href="#"> Privacy Policy</a>
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
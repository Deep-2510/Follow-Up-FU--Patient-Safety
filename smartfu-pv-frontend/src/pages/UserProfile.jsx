import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserProfile.css';

const UserProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || 'null');
    if (!userData) {
      navigate('/login');
      return;
    }
    
    setUser(userData);
    setFormData(userData);
    
    // Load additional user data
    loadUserData(userData.id);
  }, [navigate]);

  const loadUserData = async (userId) => {
    setLoading(true);
    
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockUserDetails = {
      id: userId,
      joinDate: '2023-01-15',
      lastLogin: new Date().toISOString(),
      totalFollowUps: 24,
      completedFollowUps: 18,
      averageResponseTime: '2.4 days',
      complianceScore: 94,
      notificationPreferences: {
        email: true,
        sms: false,
        push: true
      },
      dataSharingConsent: true,
      twoFactorEnabled: false
    };
    
    setUser(prev => ({ ...prev, ...mockUserDetails }));
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    
    // Mock save
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update localStorage
    localStorage.setItem('user', JSON.stringify(formData));
    
    // Update global user state
    setUser(formData);
    setEditMode(false);
    setSuccess(true);
    setLoading(false);
    
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(user, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `smartfu-data-${user.id}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  if (loading && !user) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="user-profile">
      <div className="profile-header">
        <div className="profile-avatar">
          <span>{user?.name?.charAt(0) || 'U'}</span>
        </div>
        <div className="profile-info">
          <h1>{user?.name}</h1>
          <p className="profile-email">{user?.email}</p>
          <div className="profile-tags">
            <span className="tag role">{user?.role?.toUpperCase()}</span>
            <span className="tag region">{user?.region?.toUpperCase()}</span>
            <span className="tag status active">ACTIVE</span>
          </div>
        </div>
        <div className="profile-actions">
          <button 
            className={`btn-edit ${editMode ? 'cancel' : ''}`}
            onClick={() => setEditMode(!editMode)}
          >
            {editMode ? 'Cancel' : 'Edit Profile'}
          </button>
          <button className="btn-export" onClick={handleExportData}>
            Export Data
          </button>
        </div>
      </div>

      {success && (
        <div className="success-message">
          ✅ Profile updated successfully!
        </div>
      )}

      <div className="profile-content">
        <div className="profile-section">
          <h2>Personal Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name</label>
              {editMode ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p className="form-value">{user?.name}</p>
              )}
            </div>
            
            <div className="form-group">
              <label>Email Address</label>
              {editMode ? (
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p className="form-value">{user?.email}</p>
              )}
            </div>
            
            <div className="form-group">
              <label>Phone Number</label>
              {editMode ? (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 123-4567"
                />
              ) : (
                <p className="form-value">{user?.phone || 'Not provided'}</p>
              )}
            </div>
            
            <div className="form-group">
              <label>Organization</label>
              {editMode ? (
                <input
                  type="text"
                  name="organization"
                  value={formData.organization || ''}
                  onChange={handleInputChange}
                />
              ) : (
                <p className="form-value">{user?.organization}</p>
              )}
            </div>
            
            <div className="form-group">
              <label>Region</label>
              {editMode ? (
                <select
                  name="region"
                  value={formData.region || ''}
                  onChange={handleInputChange}
                >
                  <option value="us">United States</option>
                  <option value="eu">European Union</option>
                  <option value="uk">United Kingdom</option>
                  <option value="in">India</option>
                  <option value="jp">Japan</option>
                  <option value="global">Global</option>
                </select>
              ) : (
                <p className="form-value">{user?.region?.toUpperCase()}</p>
              )}
            </div>
            
            <div className="form-group">
              <label>Specialty / Role</label>
              {editMode ? (
                <input
                  type="text"
                  name="specialty"
                  value={formData.specialty || ''}
                  onChange={handleInputChange}
                  placeholder="e.g., Pharmacovigilance, Cardiology"
                />
              ) : (
                <p className="form-value">{user?.specialty || 'Not specified'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Account Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <div className="stat-info">
                <h3>Member Since</h3>
                <p className="stat-value">
                  {user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <h3>Total Follow-ups</h3>
                <p className="stat-value">{user?.totalFollowUps || 0}</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <h3>Completed</h3>
                <p className="stat-value">{user?.completedFollowUps || 0}</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">⏱️</div>
              <div className="stat-info">
                <h3>Avg Response Time</h3>
                <p className="stat-value">{user?.averageResponseTime || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Preferences</h2>
          <div className="preferences-grid">
            <div className="preference-item">
              <label>
                <input
                  type="checkbox"
                  name="notifications_email"
                  checked={user?.notificationPreferences?.email || false}
                  onChange={handleInputChange}
                  disabled={!editMode}
                />
                <span>Email Notifications</span>
              </label>
            </div>
            
            <div className="preference-item">
              <label>
                <input
                  type="checkbox"
                  name="notifications_sms"
                  checked={user?.notificationPreferences?.sms || false}
                  onChange={handleInputChange}
                  disabled={!editMode}
                />
                <span>SMS Notifications</span>
              </label>
            </div>
            
            <div className="preference-item">
              <label>
                <input
                  type="checkbox"
                  name="notifications_push"
                  checked={user?.notificationPreferences?.push || false}
                  onChange={handleInputChange}
                  disabled={!editMode}
                />
                <span>Push Notifications</span>
              </label>
            </div>
            
            <div className="preference-item">
              <label>
                <input
                  type="checkbox"
                  name="data_sharing"
                  checked={user?.dataSharingConsent || false}
                  onChange={handleInputChange}
                  disabled={!editMode}
                />
                <span>Share anonymous data for research</span>
              </label>
            </div>
            
            <div className="preference-item">
              <label>
                <input
                  type="checkbox"
                  name="two_factor"
                  checked={user?.twoFactorEnabled || false}
                  onChange={handleInputChange}
                  disabled={!editMode}
                />
                <span>Two-Factor Authentication</span>
              </label>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Security</h2>
          <div className="security-actions">
            <button className="btn-change-password">
              Change Password
            </button>
            <button className="btn-sessions">
              Manage Active Sessions
            </button>
            <button className="btn-export-data" onClick={handleExportData}>
              Download All Data
            </button>
            <button className="btn-delete-account">
              Delete Account
            </button>
          </div>
        </div>

        {editMode && (
          <div className="save-actions">
            <button className="btn-cancel" onClick={() => setEditMode(false)}>
              Cancel
            </button>
            <button className="btn-save" onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
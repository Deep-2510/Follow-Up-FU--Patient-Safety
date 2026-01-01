import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    pendingFollowUps: 0,
    completedFollowUps: 0,
    responseRate: 0,
    complianceScore: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    
    // Mock data loading
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockUsers = JSON.parse(localStorage.getItem('smartfu_users') || '[]') || [
      {
        id: 1,
        name: 'Admin User',
        email: 'admin@smartfu.com',
        role: 'admin',
        region: 'global',
        organization: 'SmartFU Pharmaceuticals',
        status: 'active',
        createdAt: '2023-01-15',
        lastLogin: '2023-11-10'
      },
      {
        id: 2,
        name: 'Safety Analyst',
        email: 'analyst@company.com',
        role: 'analyst',
        region: 'us',
        organization: 'PharmaCorp Inc.',
        status: 'active',
        createdAt: '2023-02-20',
        lastLogin: '2023-11-09'
      },
      {
        id: 3,
        name: 'Dr. Sarah Johnson',
        email: 'doctor@hospital.com',
        role: 'hcp',
        region: 'eu',
        organization: 'Metropolitan Hospital',
        status: 'active',
        createdAt: '2023-03-10',
        lastLogin: '2023-11-08'
      },
      {
        id: 4,
        name: 'Patient User',
        email: 'patient@example.com',
        role: 'patient',
        region: 'us',
        organization: 'N/A',
        status: 'pending',
        createdAt: '2023-11-05',
        lastLogin: '2023-11-05'
      }
    ];

    const mockFollowUps = JSON.parse(localStorage.getItem('smartfu_followups') || '[]') || [
      {
        id: 1,
        case_id: 'AE-2023-001',
        patient_id: 'P001',
        hcp_id: 'HCP001',
        adverse_event: 'Severe allergic reaction',
        severity: 'severe',
        risk_score: 85,
        status: 'pending',
        created_at: '2023-11-01',
        response_confidence: 78
      },
      {
        id: 2,
        case_id: 'AE-2023-002',
        patient_id: 'P002',
        hcp_id: 'HCP002',
        adverse_event: 'Moderate headache',
        severity: 'moderate',
        risk_score: 45,
        status: 'completed',
        created_at: '2023-10-28',
        response_confidence: 92
      }
    ];

    setUsers(mockUsers);
    setFollowUps(mockFollowUps);
    
    setStats({
      totalUsers: mockUsers.length,
      activeUsers: mockUsers.filter(u => u.status === 'active').length,
      pendingFollowUps: mockFollowUps.filter(f => f.status === 'pending').length,
      completedFollowUps: mockFollowUps.filter(f => f.status === 'completed').length,
      responseRate: 65,
      complianceScore: 94
    });
    
    setLoading(false);
  };

  const userActivityData = [
    { month: 'Jan', users: 120, logins: 850 },
    { month: 'Feb', users: 150, logins: 920 },
    { month: 'Mar', users: 180, logins: 1050 },
    { month: 'Apr', users: 210, logins: 1150 },
    { month: 'May', users: 250, logins: 1250 },
    { month: 'Jun', users: 300, logins: 1450 }
  ];

  const regionData = [
    { name: 'US', value: 45 },
    { name: 'EU', value: 30 },
    { name: 'UK', value: 15 },
    { name: 'Other', value: 10 }
  ];

  const COLORS = ['#667eea', '#764ba2', '#FF4560', '#FFA726'];

  const handleUserAction = (userId, action) => {
    const updatedUsers = users.map(user => {
      if (user.id === userId) {
        if (action === 'activate') return { ...user, status: 'active' };
        if (action === 'deactivate') return { ...user, status: 'inactive' };
        if (action === 'delete') return null;
      }
      return user;
    }).filter(Boolean);
    
    setUsers(updatedUsers);
    localStorage.setItem('smartfu_users', JSON.stringify(updatedUsers));
    loadDashboardData();
  };

  const handleFollowUpAction = (followUpId, action) => {
    alert(`${action} action on follow-up ${followUpId}`);
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Comprehensive oversight and management</p>
      </div>

      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'followups' ? 'active' : ''}`}
          onClick={() => setActiveTab('followups')}
        >
          Follow-ups
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
        <button 
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="admin-overview">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <h3>Total Users</h3>
                <p className="stat-value">{stats.totalUsers}</p>
                <p className="stat-change">+12% from last month</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <h3>Active Follow-ups</h3>
                <p className="stat-value">{stats.pendingFollowUps}</p>
                <p className="stat-change">5 high priority</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-info">
                <h3>Response Rate</h3>
                <p className="stat-value">{stats.responseRate}%</p>
                <p className="stat-change">+8% improvement</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">🛡️</div>
              <div className="stat-info">
                <h3>Compliance Score</h3>
                <p className="stat-value">{stats.complianceScore}%</p>
                <p className="stat-change">Regulation compliant</p>
              </div>
            </div>
          </div>

          <div className="charts-grid">
            <div className="chart-container">
              <h3>User Growth & Activity</h3>
              <LineChart width={500} height={300} data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="users" stroke="#667eea" strokeWidth={2} />
                <Line type="monotone" dataKey="logins" stroke="#00B894" strokeWidth={2} />
              </LineChart>
            </div>
            
            <div className="chart-container">
              <h3>Regional Distribution</h3>
              <PieChart width={500} height={300}>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          </div>

          <div className="recent-activity">
            <h3>Recent Activity</h3>
            <div className="activity-list">
              <div className="activity-item">
                <div className="activity-icon">👤</div>
                <div className="activity-details">
                  <p><strong>New user registration:</strong> Dr. Michael Chen</p>
                  <span className="activity-time">2 hours ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">📝</div>
                <div className="activity-details">
                  <p><strong>Follow-up completed:</strong> Case AE-2023-015</p>
                  <span className="activity-time">4 hours ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">🔒</div>
                <div className="activity-details">
                  <p><strong>Security audit completed:</strong> All systems compliant</p>
                  <span className="activity-time">1 day ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="user-management">
          <div className="section-header">
            <h2>User Management</h2>
            <button className="btn-add-user">
              + Add New User
            </button>
          </div>

          <div className="search-bar">
            <input type="text" placeholder="Search users by name, email, or organization..." />
            <select>
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="analyst">Analyst</option>
              <option value="hcp">Healthcare Professional</option>
              <option value="patient">Patient</option>
            </select>
            <select>
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Region</th>
                  <th>Organization</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <strong>{user.name}</strong>
                          <small>Joined {new Date(user.createdAt).toLocaleDateString()}</small>
                        </div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                    <td>{user.region.toUpperCase()}</td>
                    <td>{user.organization}</td>
                    <td>
                      <span className={`status-badge ${user.status}`}>
                        {user.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-view"
                          onClick={() => alert(`Viewing ${user.name}`)}
                        >
                          View
                        </button>
                        {user.status === 'active' ? (
                          <button 
                            className="btn-deactivate"
                            onClick={() => handleUserAction(user.id, 'deactivate')}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button 
                            className="btn-activate"
                            onClick={() => handleUserAction(user.id, 'activate')}
                          >
                            Activate
                          </button>
                        )}
                        <button 
                          className="btn-delete"
                          onClick={() => {
                            if (window.confirm(`Delete user ${user.name}?`)) {
                              handleUserAction(user.id, 'delete');
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'followups' && (
        <div className="followups-management">
          <div className="section-header">
            <h2>Follow-up Management</h2>
            <div className="filter-controls">
              <select defaultValue="all">
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select defaultValue="all">
                <option value="all">All Risk Levels</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="followups-grid">
            {followUps.map(followUp => (
              <div key={followUp.id} className="followup-card">
                <div className="followup-header">
                  <h4>{followUp.case_id}</h4>
                  <span className={`status-badge ${followUp.status}`}>
                    {followUp.status.toUpperCase()}
                  </span>
                </div>
                <div className="followup-body">
                  <p className="followup-description">
                    {followUp.adverse_event}
                  </p>
                  <div className="followup-meta">
                    <span className="meta-item">
                      <strong>Severity:</strong> {followUp.severity}
                    </span>
                    <span className="meta-item">
                      <strong>Risk Score:</strong> {followUp.risk_score}
                    </span>
                    <span className="meta-item">
                      <strong>Confidence:</strong> {followUp.response_confidence}%
                    </span>
                  </div>
                  <div className="followup-actions">
                    <button className="btn-view">View Details</button>
                    <button className="btn-assign">Assign</button>
                    <button className="btn-escalate">Escalate</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Emergency from './pages/Emergency';
import EmergencyContacts from './pages/EmergencyContacts';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import CreateFollowUp from './pages/CreateFollowUp';
import UserProfile from './pages/UserProfile';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  if (!token || !user) {
    return <Navigate to="/login" />;
  }
  
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

// Public Route Component (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  if (token && user) {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Navbar />
                  <div className="content-wrapper">
                    <Dashboard />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requireAdmin>
                <div className="app-container">
                  <Navbar />
                  <div className="content-wrapper">
                    <AdminDashboard />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/create-followup" 
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Navbar />
                  <div className="content-wrapper">
                    <CreateFollowUp />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Navbar />
                  <div className="content-wrapper">
                    <UserProfile />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
  path="/emergency" 
  element={
    <ProtectedRoute>
      <div className="app-container">
        <Navbar />
        <div className="content-wrapper">
          <Emergency />
        </div>
      </div>
    </ProtectedRoute>
  } 
/>

<Route 
  path="/emergency-contacts" 
  element={
    <ProtectedRoute>
      <div className="app-container">
        <Navbar />
        <div className="content-wrapper">
          <EmergencyContacts />
        </div>
      </div>
    </ProtectedRoute>
  } 
/>
          
          <Route path="/" element={<Navigate to="/login" />} />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
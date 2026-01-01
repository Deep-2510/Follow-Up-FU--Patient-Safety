import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || 'null');
      
      if (token && userData) {
        setUser(userData);
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      // Check mock users first
      const mockUsers = [
        {
          id: 1,
          email: 'admin@smartfu.com',
          password: 'admin123',
          role: 'admin',
          name: 'Admin User',
          region: 'global'
        },
        {
          id: 2,
          email: 'analyst@company.com',
          password: 'analyst123',
          role: 'analyst',
          name: 'Safety Analyst',
          region: 'us'
        },
        {
          id: 3,
          email: 'doctor@hospital.com',
          password: 'doctor123',
          role: 'hcp',
          name: 'Dr. Smith',
          region: 'eu'
        },
        {
          id: 4,
          email: 'dp302817@gmail.com',
          password: 'Deep2510@',
          role: 'admin',
          name: 'Deep Patel',
          region: 'in'
        }
      ];

      // Check registered users from localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('smartfu_users') || '[]');
      
      // Combine mock and registered users
      const allUsers = [...mockUsers, ...registeredUsers];
      
      const foundUser = allUsers.find(
        u => u.email === email && u.password === password
      );

      if (foundUser) {
        const token = btoa(`${email}:${Date.now()}`);
        const userData = {
          id: foundUser.id,
          email: foundUser.email,
          role: foundUser.role,
          name: foundUser.name,
          region: foundUser.region,
          organization: foundUser.organization,
          specialty: foundUser.specialty
        };
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        setUser(userData);
        
        return { success: true, user: userData };
      }
      
      return { success: false, message: 'Invalid credentials' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Login failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!localStorage.getItem('token')
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('rural_auth_token'));
  const [loading, setLoading] = useState(true);

  // Initialize auth state from token
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        if (response.success && response.user) {
          setUser(response.user);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Failed to load user profile with token:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  // Login handler
  const login = async (identifier, password, selectedRole) => {
    const response = await api.post('/auth/login', {
      identifier,
      password,
      selectedRole
    });

    if (response.success && response.token) {
      localStorage.setItem('rural_auth_token', response.token);
      setToken(response.token);
      setUser(response.user);
      return response;
    }
    throw new Error(response.message || 'Login failed.');
  };

  // Register Buyer handler
  const registerBuyer = async (formData) => {
    const response = await api.post('/auth/register/buyer', formData);
    if (response.success && response.token) {
      localStorage.setItem('rural_auth_token', response.token);
      setToken(response.token);
      setUser(response.user);
      return response;
    }
    throw new Error(response.message || 'Registration failed.');
  };

  // Register Producer handler
  const registerProducer = async (formData) => {
    const response = await api.post('/auth/register/producer', formData);
    if (response.success && response.token) {
      localStorage.setItem('rural_auth_token', response.token);
      setToken(response.token);
      setUser(response.user);
      return response;
    }
    throw new Error(response.message || 'Producer registration failed.');
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('rural_auth_token');
    setToken(null);
    setUser(null);
  };

  const isBuyer = user?.role === 'buyer';
  const isProducer = user?.role === 'producer';
  const isAdmin = user?.role === 'admin';
  const isVerifiedProducer = isProducer && user?.profile?.verification_status === 'approved';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        registerBuyer,
        registerProducer,
        logout,
        isBuyer,
        isProducer,
        isAdmin,
        isVerifiedProducer,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

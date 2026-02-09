import React, { createContext, useState, useEffect, useContext } from 'react';
import { loginUser, registerUser, getMe } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await getMe();
          setUser(response.data);
        } catch (err) {
          console.error("Failed to fetch user data with token:", err);
          logout(); // Clear invalid token
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await loginUser(username, password);
      const newToken = response.data.access_token;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      // Fetch user details immediately after login
      const userResponse = await getMe();
      setUser(userResponse.data);
      setLoading(false);
      return true;
    } catch (err) {
      console.error("Login failed:", err);
      setError("Invalid credentials or login failed.");
      setLoading(false);
      return false;
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      await registerUser(userData);
      setLoading(false);
      return true;
    } catch (err) {
      console.error("Registration failed:", err.response ? err.response.data : err);
      setError(err.response ? err.response.data.detail : "Registration failed.");
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

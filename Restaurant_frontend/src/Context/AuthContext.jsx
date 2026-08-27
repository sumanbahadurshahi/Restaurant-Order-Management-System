import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const extractErrorMessage = (err, fallback) => {
  if (!err.response?.data) return err.message || fallback;
  const data = err.response.data;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.non_field_errors) return Array.isArray(data.non_field_errors) ? data.non_field_errors.join(' ') : data.non_field_errors;
  
  const messages = Object.entries(data).map(([key, val]) => {
    const text = Array.isArray(val) ? val.join(' ') : String(val);
    return `${key}: ${text}`;
  });
  return messages.length > 0 ? messages.join(' | ') : fallback;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('restaurant_token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('restaurant_token');
      if (savedToken) {
        try {
          setToken(savedToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
          const res = await api.get('/auth/me/');
          setUser(res.data);
        } catch (err) {
          console.error('Failed to load user profile:', err);
          logout(); // Clear invalid token
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login/', { email, password });
      const { token: authToken, user: loggedUser } = res.data;
      
      localStorage.setItem('restaurant_token', authToken);
      setToken(authToken);
      setUser(loggedUser);
      api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      
      return loggedUser;
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Invalid email or password');
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register/', userData);
      const { token: authToken, user: newUser } = res.data;

      localStorage.setItem('restaurant_token', authToken);
      setToken(authToken);
      setUser(newUser);
      api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

      return newUser;
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Registration failed');
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('restaurant_token');
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];
  };

  const updateProfile = async (updatedData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.put(`/customers/${user.id}/`, updatedData);
      setUser(res.data);
      return res.data;
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Profile update failed');
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.is_staff === true;

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, register, logout, updateProfile, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

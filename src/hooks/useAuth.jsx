// src/hooks/useAuth.js
import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { API_AUTH_URL } from '@/lib/config';

const AuthContext = createContext();
const TOKEN_KEY = 'auth_token';
const AUTH_API_URL = API_AUTH_URL;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      loadUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async (token) => {
    try {
      const res = await fetch(`${AUTH_API_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setSession({ token });
      } else {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setSession(null);
      }
    } catch (err) {
      console.error(err);
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email, password, userData) => {
    try {
      const res = await fetch(`${AUTH_API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, ...userData }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Signup failed');

      toast.success('Registration successful');
      return data;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const signIn = async (email, password) => {
    try {
      const res = await fetch(`${AUTH_API_URL}/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem(TOKEN_KEY, data.token);
      setSession({ token: data.token });
      await loadUser(data.token);
      toast.success('Login successful');
      // Return user data including role for navigation
      return data;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setSession(null);
    toast.success('Signed out successfully');
    navigate('/auth');
  };

  const refreshUser = () => {
    const token = session?.token || localStorage.getItem(TOKEN_KEY);
    if (token) {
      loadUser(token);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        token: session?.token || localStorage.getItem(TOKEN_KEY),
        signUp,
        signIn,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};


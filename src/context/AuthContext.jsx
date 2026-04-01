import React, { createContext, useState, useEffect, useMemo, useContext } from "react";
import apiClient from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      setUser(null);
    }
  }, []);

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const { data } = await apiClient.post("/api/auth/login", { email, password });
      const userData = data?.user ?? null;
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('isLoggedIn', 'true');
        setUser(userData);
      }
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiClient.post("/api/auth/logout");
    } catch (err) {
      console.error("Logout flush failed on backend, cleaning up local...", err);
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('isLoggedIn');
      setUser(null);
    }
  };

  const refreshSession = async () => {
    try {
      const { data } = await apiClient.get("/api/auth/me");
      if (data?.authenticated) {
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('isLoggedIn', 'true');
        setUser(data.user);
      } else {
        localStorage.removeItem('user');
        localStorage.removeItem('isLoggedIn');
        setUser(null);
      }
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('isLoggedIn');
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshSession }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
import { useEffect, useState } from "react";
import { login as apiLogin, logout as apiLogout, refresh } from "../api/auth";
import { isAuthError, setAccessToken, setAuthFailureHandler } from "../api/axiosInstance";
import AuthContext from "./AuthContext";

const RETRY_DELAYS = [1000, 2000]; // wait before retrying a temporary startup failure
const REFRESH_INTERVAL = 10 * 60 * 1000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isSignedIn = Boolean(user);

  useEffect(() => {
    setAuthFailureHandler(() => {
      setAccessToken(null);
      setUser(null);
    });
  }, []);

  // On every load, try the refresh cookie. A 401/403 means signed out; network
  // errors and 5xx are retried so a sleeping backend does not end the session.
  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt += 1) {
        try {
          const body = await refresh();
          if (cancelled) return;
          setAccessToken(body.data.accessToken);
          setUser(body.data.user);
          break;
        } catch (error) {
          if (cancelled) return;
          if (isAuthError(error) || attempt === RETRY_DELAYS.length) break;
          await wait(RETRY_DELAYS[attempt]);
        }
      }
      if (!cancelled) setLoading(false);
    };

    start();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the short-lived access token fresh while the dashboard stays open.
  useEffect(() => {
    if (!isSignedIn) return undefined;

    const intervalId = window.setInterval(async () => {
      try {
        const body = await refresh();
        setAccessToken(body.data.accessToken);
      } catch (error) {
        if (isAuthError(error)) {
          setAccessToken(null);
          setUser(null);
        }
      }
    }, REFRESH_INTERVAL);

    return () => window.clearInterval(intervalId);
  }, [isSignedIn]);

  const login = async (credentials) => {
    const body = await apiLogin(credentials);
    const { user: nextUser, accessToken } = body.data;

    if (nextUser.role !== "ADMIN") {
      // Do not keep a non-admin session alive in this app.
      setAccessToken(accessToken);
      await apiLogout().catch(() => {});
      setAccessToken(null);
      throw new Error("This account does not have admin access.");
    }

    setAccessToken(accessToken);
    setUser(nextUser);
  };

  const logout = async () => {
    try {
      await apiLogout();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

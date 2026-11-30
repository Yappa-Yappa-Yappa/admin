import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL}/api`,
  withCredentials: true,
});

// The access token lives in memory only; the refresh token is an httpOnly cookie.
let accessToken = null;
let authFailureHandler = () => {};
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setAuthFailureHandler = (fn) => {
  authFailureHandler = fn;
};

export const isAuthError = (error) => [401, 403].includes(error?.response?.status);

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message || error?.response?.data?.error || fallback;

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

const PUBLIC_PATHS = ["/auth/login", "/auth/refresh"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";

    if (
      error.response?.status !== 401 ||
      original?._retry ||
      PUBLIC_PATHS.some((path) => url.includes(path))
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      refreshPromise ??= api
        .post("/auth/refresh")
        .then((response) => {
          const nextToken = response.data?.data?.accessToken;
          if (!nextToken) throw new Error("Refresh response did not include an access token");
          accessToken = nextToken;
          return nextToken;
        })
        .finally(() => {
          refreshPromise = null;
        });

      const nextToken = await refreshPromise;
      original.headers.Authorization = `Bearer ${nextToken}`;
      return api(original);
    } catch (refreshError) {
      // Only a real auth failure ends the session; network errors and 5xx do not.
      if (isAuthError(refreshError)) authFailureHandler();
      return Promise.reject(refreshError);
    }
  },
);

export default api;

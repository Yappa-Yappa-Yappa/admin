import api from "./axiosInstance";

export const login = async (data) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const refresh = async () => {
  const res = await api.post("/auth/refresh");
  return res.data;
};

export const logout = async () => {
  const res = await api.post("/auth/logout");
  return res.data;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const res = await api.patch("/user/update-password", { currentPassword, newPassword });
  return res.data;
};

export const getHealth = async () => {
  const res = await api.get("/health");
  return res.data;
};

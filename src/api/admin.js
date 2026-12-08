import api from "./axiosInstance";

export const getStats = async () => {
  const res = await api.get("/admin/stats");
  return res.data.data;
};

export const getUsers = async ({ page = 1, limit = 20, search = "" } = {}) => {
  const res = await api.get("/admin/users", { params: { page, limit, search } });
  return res.data.data;
};

export const updateUserRole = async (userId, role) => {
  const res = await api.patch(`/admin/users/${userId}/role`, { role });
  return res.data.data;
};

export const verifyUser = async (userId) => {
  const res = await api.patch(`/admin/users/${userId}/verify`);
  return res.data.data;
};

export const getAuditLogs = async ({ page = 1, limit = 20, action = "" } = {}) => {
  const res = await api.get("/admin/audit-logs", { params: { page, limit, action } });
  return res.data.data;
};

export const getReports = async ({ status = "" } = {}) => {
  const res = await api.get("/reports", { params: { status } });
  return res.data.data;
};

export const resolveReport = async (reportId, status) => {
  const res = await api.patch(`/reports/${reportId}`, { status });
  return res.data.data;
};

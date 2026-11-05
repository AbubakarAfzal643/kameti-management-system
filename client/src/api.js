import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "/api").trim().replace(/\/$/, "");
const baseURL = !rawBaseUrl.endsWith("/api") && rawBaseUrl.startsWith("http")
  ? `${rawBaseUrl}/api`
  : rawBaseUrl;

const api = axios.create({
  baseURL,
  timeout: 60000,
});

// Attach JWT token to all outgoing API requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("kameti_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses for global error and auth session expiry handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("kameti_token");
      localStorage.removeItem("kameti_role");
    }
    const message = err.response?.data?.message || err.message || "Request failed";
    return Promise.reject(new Error(message));
  }
);

// Auth & Public endpoints
export const loginWithCode = (code) =>
  api.post("/auth/login", { code }).then((r) => r.data);

export const fetchCurrentUser = () =>
  api.get("/auth/me").then((r) => r.data);

export const fetchPublicSummary = () =>
  api.get("/public/summary").then((r) => r.data);

// Existing Protected Endpoints
export const fetchDashboard = () => api.get("/dashboard").then((r) => r.data);
export const fetchPaymentCollection = () => api.get("/collection").then((r) => r.data);
export const createPaymentCollectionRecord = (payload) =>
  api.post("/collection", payload).then((r) => r.data);
export const importPaymentCollectionRecords = (records) =>
  api.post("/collection/import", { records }).then((r) => r.data);
export const deletePaymentCollectionRecord = (id) =>
  api.delete(`/collection/${id}`).then((r) => r.data);
export const fetchKameti = () => api.get("/kameti").then((r) => r.data);
export const saveKameti = (payload) => api.put("/kameti", payload).then((r) => r.data);
export const activateKameti = () => api.post("/kameti/activate").then((r) => r.data);
export const generateSchedules = () => api.post("/kameti/generate-schedules").then((r) => r.data);

export const fetchMembers = () => api.get("/members").then((r) => r.data);
export const createMember = (payload) => api.post("/members", payload).then((r) => r.data);
export const updateMember = (id, payload) => api.put(`/members/${id}`, payload).then((r) => r.data);
export const removeMember = (id) => api.delete(`/members/${id}`).then((r) => r.data);
export const randomDraw = (confirmRedraw = false) =>
  api.post("/members/random-draw", { confirmRedraw }).then((r) => r.data);
export const clearPayoutOrder = () => api.post("/members/clear-payout-order").then((r) => r.data);
export const savePayoutOrder = (assignments) =>
  api.post("/members/payout-order", { assignments }).then((r) => r.data);

export const fetchContributions = (params) => api.get("/contributions", { params }).then((r) => r.data);
export const payContribution = (id, payload) => api.post(`/contributions/${id}/pay`, payload).then((r) => r.data);
export const correctContribution = (id, payload) =>
  api.put(`/contributions/${id}/correct`, payload).then((r) => r.data);

export const fetchPayouts = () => api.get("/payouts").then((r) => r.data);
export const completePayout = (id, payload) => api.post(`/payouts/${id}/complete`, payload).then((r) => r.data);
export const correctPayout = (id, payload) => api.put(`/payouts/${id}/correct`, payload).then((r) => r.data);

export const fetchHistory = (params) => api.get("/history", { params }).then((r) => r.data);

export function exportHistoryUrl() {
  const base = import.meta.env.VITE_API_URL || "/api";
  const token = localStorage.getItem("kameti_token") || "";
  const tokenParam = token ? `?token=${encodeURIComponent(token)}` : "";
  return `${base}/history/export.csv${tokenParam}`;
}

export default api;

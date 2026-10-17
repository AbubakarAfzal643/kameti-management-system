import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "/api").trim().replace(/\/$/, "");
const baseURL = !rawBaseUrl.endsWith("/api") && rawBaseUrl.startsWith("http")
  ? `${rawBaseUrl}/api`
  : rawBaseUrl;

const api = axios.create({
  baseURL,
  timeout: 60000,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || "Request failed";
    return Promise.reject(new Error(message));
  }
);

export const fetchDashboard = () => api.get("/dashboard").then((r) => r.data);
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
  return `${base}/history/export.csv`;
}

export default api;

import axios from "axios";

const baseURL = "https://singleserveai.onrender.com"; //http://localhost:4000
export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ssa_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const auth = {
  login: (email, password) => api.post("/api/auth/login", { email, password }).then((r) => r.data),
  register: (payload) => api.post("/api/auth/register", payload).then((r) => r.data),
};

export const chat = {
  send: (body) => api.post("/api/chat/message", body).then((r) => r.data),
  escalate: (interactionId) => api.post("/api/chat/escalate", { interactionId }).then((r) => r.data),
  session: (sid) => api.get(`/api/chat/session/${sid}`).then((r) => r.data),
};

export const customers = {
  get: (id) => api.get(`/api/customers/${id}`).then((r) => r.data),
  memory: (id) => api.get(`/api/customers/${id}/memory`).then((r) => r.data),
  interactions: (id) => api.get(`/api/customers/${id}/interactions`).then((r) => r.data),
  upsert: (payload) => api.post("/api/customers", payload).then((r) => r.data),
};

export const analytics = {
  dashboard: () => api.get("/api/analytics/dashboard").then((r) => r.data),
  churn: () => api.get("/api/analytics/churn-risk").then((r) => r.data),
  channels: () => api.get("/api/analytics/channel-patterns").then((r) => r.data),
};

export const admin = {
  handoffs: () => api.get("/api/admin/handoffs").then((r) => r.data),
  claim: (id) => api.post(`/api/admin/agent/handoff/${id}`).then((r) => r.data),
  audit: () => api.get("/api/admin/audit-log").then((r) => r.data),
};

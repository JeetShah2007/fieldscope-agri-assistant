import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("agri_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data) => api.post("/auth/register", data).then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
};

export const diagnoseApi = {
  upload: (file) => {
    const form = new FormData();
    form.append("image", file);
    return api
      .post("/diagnose", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data);
  },
  history: () => api.get("/diagnose/history").then((r) => r.data),
  clearHistory: () => api.delete("/diagnose/history").then((r) => r.data),
};

export const chatApi = {
  // Resolves to { reply, source } where source is "ai" or "offline".
  send: (messages, diagnosisId) =>
    api.post("/chat", { messages, diagnosisId }).then((r) => r.data),
};

export const weatherApi = {
  get: (place) => api.get("/weather", { params: { place } }).then((r) => r.data),
};

export const yieldApi = {
  predict: (payload) => api.post("/yield", payload).then((r) => r.data),
};

export default api;
import axios from "axios";
import authService from "./authService";

const hostname = window.location.hostname;
const isLocalNetwork =
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  /^192\.168\./.test(hostname) ||
  /^10\./.test(hostname) ||
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname);

const baseURL =
  process.env.REACT_APP_API_URL ||
  (isLocalNetwork
    ? `${window.location.protocol}//${hostname}:5000/api`
    : "https://nidhiflow-backend.onrender.com/api");

const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

/* Attach token automatically */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* Handle global errors (401 auto logout) */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      authService.logout();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
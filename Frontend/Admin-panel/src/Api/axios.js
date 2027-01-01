import axios from "axios";
import config from "../config";
import { getAuthToken, clearAuthSession } from "../Utils/authStorage";

console.log(
  "API BASE URL:",
  config.API_BASE_URL
);

const api = axios.create({
  baseURL: config.API_BASE_URL,
});

api.interceptors.request.use((req) => {
  console.log(
    "FINAL REQUEST URL:",
    req.baseURL + req.url
  );

  const token = getAuthToken();

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Session expired or unauthorized (401). Clearing current portal auth token.");
      clearAuthSession();

      const currentPath = window.location.pathname;
      if (!currentPath.includes("/login")) {
        if (currentPath.startsWith("/superadmin")) {
          window.location.href = "/superadmin/login";
        } else if (currentPath.startsWith("/guardian")) {
          window.location.href = "/guardian/login";
        } else {
          window.location.href = "/admin/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
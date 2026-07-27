import axios from "axios";
import { settings } from "@/lib/settings";

export const apiClient = axios.create({
  baseURL: settings.backendUrl,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // La sesión expiró o el token no es válido: limpiar y volver a login
      // en vez de fallar en silencio dejando la pantalla a medio cargar.
      localStorage.removeItem("token");
      if (typeof window !== "undefined" && window.location.pathname !== "/auth") {
        window.location.href = "/auth";
      }
    }
    return Promise.reject(error);
  }
);
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
export { API_BASE_URL };
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

export const api = axios.create({ baseURL: API_BASE_URL });

export const resolveUrl = (path: string): string => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_ORIGIN}${path}`;
};

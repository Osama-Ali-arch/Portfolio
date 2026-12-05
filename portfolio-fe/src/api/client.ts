import axios from "axios";

const defaultApi = import.meta.env.DEV ? "http://localhost:5000/api" : "https://osama-portfolio-5jhu.onrender.com/api";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL?.trim() || defaultApi).replace(/\/+$/, "");
export { API_BASE_URL };
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 12_000 });

export const resolveUrl = (path: string): string => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/") && !path.startsWith("//")) return `${API_ORIGIN}${path}`;
  return "";
};

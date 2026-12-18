import { api } from "./client";
import type { AdminSessionsResponse, AdminSessionStatus, Profile, Project, Skill, Service, SocialIcon, SiteSettings } from "../types";

export const siteSettingsApi = {
  get: () => api.get<{ data: SiteSettings }>("/site-settings"),
  update: (data: Partial<SiteSettings>) => api.patch<{ data: SiteSettings }>("/site-settings", data),
};

export const authApi = {
  login: (data: { username: string; password: string; deviceModel?: string; iPad?: boolean }) =>
    api.post<{ success: boolean; token: string; username: string }>("/auth/login", data),
  me: () => api.get("/auth/me"),
  logout: () => api.post("/auth/logout", undefined, { timeout: 10_000 }),
  logoutSession: (id: string) =>
    api.post<{ success: boolean; isCurrent: boolean }>(`/auth/sessions/${encodeURIComponent(id)}/logout`, undefined, { timeout: 10_000 }),
  getSessions: (params: { page: number; status?: AdminSessionStatus }, signal?: AbortSignal) =>
    api.get<{ data: AdminSessionsResponse }>("/auth/sessions", { params, signal }),
};

export const profileApi = {
  get: () => api.get<{ data: Profile }>("/profile"),
  update: (data: Profile) => api.put<{ data: Profile }>("/profile", data),
};

export const projectsApi = {
  getAll: () => api.get<{ data: Project[] }>("/projects"),
  create: (data: Project) => api.post<{ data: Project }>("/projects", data),
  update: (id: string, data: Project) => api.put<{ data: Project }>(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
};

export const skillsApi = {
  getAll: () => api.get<{ data: Skill[] }>("/skills"),
  create: (data: Skill) => api.post<{ data: Skill }>("/skills", data),
  update: (id: string, data: Skill) => api.put<{ data: Skill }>(`/skills/${id}`, data),
  delete: (id: string) => api.delete(`/skills/${id}`),
};

export const servicesApi = {
  getAll: () => api.get<{ data: Service[] }>("/services"),
  create: (data: Service) => api.post<{ data: Service }>("/services", data),
  update: (id: string, data: Service) => api.put<{ data: Service }>(`/services/${id}`, data),
  delete: (id: string) => api.delete(`/services/${id}`),
};

export const socialApi = {
  getAll: () => api.get<{ data: SocialIcon[] }>("/social"),
  create: (data: SocialIcon) => api.post<{ data: SocialIcon }>("/social", data),
  update: (id: string, data: SocialIcon) => api.put<{ data: SocialIcon }>(`/social/${id}`, data),
  delete: (id: string) => api.delete(`/social/${id}`),
};

export const uploadApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<{ url: string; reused?: boolean }>("/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  delete: (url: string) =>
    api.delete<{ deleted: boolean; message: string }>("/upload", { data: { url } }),
};

export const analyticsApi = {
  getSummary: (params?: { from?: string; to?: string }) =>
    api.get<{ data: import("../types").AnalyticsSummary }>("/analytics/summary", { params }),
  getVisits: (params?: { page?: number; limit?: number; from?: string; to?: string }) =>
    api.get<{ data: import("../types").VisitsResponse }>("/analytics/visits", { params }),
  getReferrals: (params?: { from?: string; to?: string }) =>
    api.get<{ data: import("../types").ReferralsData }>("/analytics/referrals", { params }),
};

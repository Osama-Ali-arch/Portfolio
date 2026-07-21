import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/endpoints";

export const useLogin = () =>
  useMutation({
    mutationFn: async ({ username, password }: { username: string; password: string }) => {
      const res = await authApi.login(username, password);
      return res.data;
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
    },
  });

export const isAuthenticated = (): boolean => !!localStorage.getItem("token");

export const logout = (): void => {
  localStorage.removeItem("token");
  window.location.href = "/login";
};

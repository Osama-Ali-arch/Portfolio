import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/endpoints";

const getDeviceModel = async (): Promise<string | undefined> => {
  const hints = (navigator as Navigator & {
    userAgentData?: {
      getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string }>;
    };
  }).userAgentData;
  if (!hints?.getHighEntropyValues) return undefined;

  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      hints.getHighEntropyValues(["model"]),
      new Promise<undefined>((resolve) => { timeout = setTimeout(resolve, 150); }),
    ]);
    return result?.model?.trim().slice(0, 80) || undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
};

export const useLogin = () =>
  useMutation({
    mutationFn: async ({ username, password }: { username: string; password: string }) => {
      const deviceModel = await getDeviceModel();
      const iPad = /iPad/i.test(navigator.userAgent)
        || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
      const res = await authApi.login({ username, password, deviceModel, iPad });
      return res.data;
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
    },
  });

export const isAuthenticated = (): boolean => !!localStorage.getItem("token");

export const useLogout = () =>
  useMutation({
    mutationFn: async (sessionId?: string) => {
      const token = localStorage.getItem("token");
      let isCurrent = true;
      if (sessionId) {
        const response = await authApi.logoutSession(sessionId);
        isCurrent = response.data.isCurrent;
      } else {
        await authApi.logout();
      }
      if (isCurrent && localStorage.getItem("token") === token) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
      return isCurrent;
    },
  });

import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { PortfolioData } from "../types";

export const usePortfolioData = () =>
  useQuery({
    queryKey: ["portfolio"],
    queryFn: async ({ signal }) => {
      const res = await api.get<{ data: PortfolioData }>("/portfolio", { signal });
      return res.data.data;
    },
    staleTime: 60_000,
    refetchOnMount: "always",
    retry: 1,
  });

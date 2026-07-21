import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { PortfolioData } from "../types";

export const usePortfolioData = () =>
  useQuery({
    queryKey: ["portfolio"],
    queryFn: async () => {
      const res = await api.get<{ data: PortfolioData }>("/portfolio");
      return res.data.data;
    },
    staleTime: 60_000,
  });

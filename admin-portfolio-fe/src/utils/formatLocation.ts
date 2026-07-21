import type { Visit } from "../types";

export const formatVisitLocation = (visit: Pick<Visit, "city" | "region" | "country">): string => {
  const parts = [visit.city, visit.region, visit.country].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
};

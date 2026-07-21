import { useEffect } from "react";
import { initAnalytics, setupClickTracking, setupSessionEnd } from "./tracker";

export const useAnalytics = () => {
  useEffect(() => {
    void initAnalytics();
    setupClickTracking();
    setupSessionEnd();
  }, []);
};

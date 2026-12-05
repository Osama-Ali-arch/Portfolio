import { useEffect } from "react";
import type { PortfolioPalette as Palette } from "../types";

export function PortfolioPalette({ palette }: { palette: Palette }) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.palette = palette;
    const color = getComputedStyle(root).getPropertyValue("--bg-deep").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [palette]);

  return null;
}

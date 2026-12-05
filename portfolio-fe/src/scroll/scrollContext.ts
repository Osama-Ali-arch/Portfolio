import { createContext, useContext } from "react";
import type Lenis from "lenis";

export const ScrollContext = createContext<{ lenis: Lenis | null; scrollTo: (target: string) => void }>({
  lenis: null,
  scrollTo: () => {},
});

export const useScroll = () => useContext(ScrollContext);

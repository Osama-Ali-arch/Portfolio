import { createContext, useContext } from "react";
import { scrollActStore } from "./scrollActStore";
import type { ActVisualState } from "./scrollActs";

export const ScrollActContext = createContext<ActVisualState>(scrollActStore);
export const useScrollActState = () => useContext(ScrollActContext);

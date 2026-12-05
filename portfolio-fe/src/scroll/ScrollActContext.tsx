import { useState, useEffect, type ReactNode } from "react";
import { subscribeScrollAct, scrollActStore } from "./scrollActStore";
import type { ActVisualState } from "./scrollActs";

import { ScrollActContext } from "./scrollActState";

export const ScrollActProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<ActVisualState>(() => ({ ...scrollActStore }));

  useEffect(() => subscribeScrollAct((next) => setState({ ...next })), []);

  return (
    <ScrollActContext.Provider value={state}>{children}</ScrollActContext.Provider>
  );
};

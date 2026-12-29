"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { Call } from "@/data/portfolio";

export type BreakId = "alt" | "fade" | "link" | "wide";

type PageState = {
  call: Call | null;
  setCall: (call: Call) => void;
  broken: BreakId[];
  toggleBreak: (id: BreakId) => void;
};

const PageStateContext = createContext<PageState | null>(null);

export const usePageState = () => {
  const state = useContext(PageStateContext);
  if (!state) throw new Error("usePageState must be used inside PageStateProvider");
  return state;
};

export const PageStateProvider = ({ children }: { children: React.ReactNode }) => {
  const [call, setCall] = useState<Call | null>(null);
  const [broken, setBroken] = useState<BreakId[]>([]);

  const state = useMemo(() => {
    const toggleBreak = (id: BreakId) =>
      setBroken((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    return { call, setCall, broken, toggleBreak };
  }, [call, broken]);

  return (
    <PageStateContext.Provider value={state}>
      <div data-call={call ?? "none"} className="bg-tag">{children}</div>
    </PageStateContext.Provider>
  );
};

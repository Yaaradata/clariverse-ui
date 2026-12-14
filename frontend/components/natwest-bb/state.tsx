"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Bundle, Screen1 } from "@/lib/natwest-bb/types";

export type Choice = "accepted" | "reassigned" | "not_taken";
export type Theme = "light" | "dark";

type BB = {
  b: Bundle;
  period: string;
  setPeriod: (p: string) => void;
  s1: Screen1;
  theme: Theme;
  setTheme: (t: Theme) => void;
  choices: Record<string, Choice>;
  decide: (id: string, c: Choice | null) => void;
  door: (id: string) => string;
};

const Ctx = createContext<BB | null>(null);

export function useBB() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBB outside BBProvider");
  return v;
}

const PERIOD_KEY = "bb-period";
const THEME_KEY = "bb-theme";

/** Period, theme and the session's decisions (Accept / Assign / Not now). Nothing leaves the browser. */
export function BBProvider({
  bundle,
  children,
}: {
  bundle: Bundle;
  children: ReactNode;
}) {
  const [period, setP] = useState(bundle.meta.defaultPeriod);
  const [theme, setT] = useState<Theme>("light");
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  useEffect(() => {
    try {
      const p = sessionStorage.getItem(PERIOD_KEY);
      if (p && bundle.periods[p]) setP(p);
      const t = new URLSearchParams(window.location.search).get("theme");
      const saved = t ?? sessionStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") setT(saved);
    } catch {
      // storage blocked: keep the defaults
    }
  }, [bundle]);
  const setPeriod = useCallback((p: string) => {
    setP(p);
    try {
      sessionStorage.setItem(PERIOD_KEY, p);
    } catch {
      // storage blocked
    }
  }, []);
  const setTheme = useCallback((t: Theme) => {
    setT(t);
    try {
      sessionStorage.setItem(THEME_KEY, t);
    } catch {
      // storage blocked
    }
  }, []);
  const value = useMemo<BB>(() => {
    const doors = new Map(bundle.doors.map((d) => [d.id, d.label]));
    return {
      b: bundle,
      period,
      setPeriod,
      s1: bundle.periods[period] ?? bundle.periods[bundle.meta.defaultPeriod],
      theme,
      setTheme,
      choices,
      decide: (id, c) =>
        setChoices((x) => {
          const n = { ...x };
          if (c) n[id] = c;
          else delete n[id];
          return n;
        }),
      door: (id) => doors.get(id) ?? id,
    };
  }, [bundle, period, setPeriod, theme, setTheme, choices]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

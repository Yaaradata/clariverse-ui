"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  Action,
  ActionState,
  Bundle,
  Pattern,
} from "@/lib/natwest-v3/types";

type Drawer = { kind: "why"; patternId: string } | { kind: "how" } | null;

type V3 = {
  b: Bundle;
  pattern: (id: string) => Pattern;
  owner: (id: string | null | undefined) => string;
  brandName: (id: string) => string;
  brandChip: (id: string) => string;
  period: string;
  setPeriod: (p: string) => void;
  /** The object as it reads in the selected period: its `byPeriod[period]` fields laid over the default ones. */
  inPeriod: <T extends object>(o: T) => T;
  periodLabel: string;
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  actionState: (a: Action) => {
    state: ActionState;
    date: string | null;
    by?: string;
  };
  decide: (id: string, state: ActionState) => void;
  askOpen: boolean;
  askQuestion: string;
  openAsk: (q?: string) => void;
  closeAsk: () => void;
  drawer: Drawer;
  setDrawer: (d: Drawer) => void;
  page: string;
};

const Ctx = createContext<V3 | null>(null);

export function useV3() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useV3 outside V3Provider");
  return v;
}

/** Day of the frozen demo, never the system clock. */
function demoDay(b: Bundle) {
  const d = new Date(b.scenario.today);
  return `${d.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()]}`;
}

const PERIOD_KEY = "v3-period";
const THEME_KEY = "v3-theme";

/** Which page's suggested Ask LisN questions to show. */
function pageOf(path: string) {
  if (path.includes("/pattern/")) return "pattern";
  if (path.includes("/product/cards")) return "cards";
  if (path.includes("/business/retail")) return "retail";
  if (path.includes("/actions")) return "actions";
  if (path.includes("/more")) return "more";
  return "brief";
}

export function V3Provider({
  bundle,
  children,
}: {
  bundle: Bundle;
  children: ReactNode;
}) {
  const page = pageOf(usePathname() ?? "");
  const [period, setPeriodState] = useState(bundle.scenario.defaultPeriod);
  const [theme, setThemeState] = useState<"dark" | "light">("light");
  useEffect(() => {
    try {
      const t = sessionStorage.getItem(THEME_KEY);
      if (t === "dark" || t === "light") setThemeState(t);
    } catch {
      // storage blocked: keep light
    }
  }, []);
  const setTheme = useCallback((t: "dark" | "light") => {
    setThemeState(t);
    try {
      sessionStorage.setItem(THEME_KEY, t);
    } catch {
      // storage blocked: the choice lasts until reload
    }
  }, []);
  // The chosen period lasts for this browser session, so a reload or a typed URL keeps it (a viewer convenience only).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(PERIOD_KEY);
      if (saved && bundle.scenario.periods.some((p) => p.id === saved))
        setPeriodState(saved);
    } catch {
      // storage blocked: keep the default
    }
  }, [bundle]);
  const setPeriod = useCallback((p: string) => {
    setPeriodState(p);
    try {
      sessionStorage.setItem(PERIOD_KEY, p);
    } catch {
      // storage blocked: the choice lasts until the page is reloaded
    }
  }, []);
  const [decisions, setDecisions] = useState<Record<string, ActionState>>({});
  const [askOpen, setAskOpen] = useState(false);
  const [askQuestion, setAskQuestion] = useState("");
  const [drawer, setDrawer] = useState<Drawer>(null);

  const neutral = bundle.bank.displayMode === "neutral";
  const value = useMemo<V3>(() => {
    const pats = new Map(bundle.patterns.map((p) => [p.id, p]));
    const owners = new Map(bundle.bank.owners.map((o) => [o.id, o.role]));
    const brands = new Map(bundle.bank.brands.map((x) => [x.id, x]));
    return {
      b: bundle,
      pattern: (id) => pats.get(id) as Pattern,
      owner: (id) => (id ? (owners.get(id) ?? "") : ""),
      brandName: (id) => {
        const x = brands.get(id);
        return x ? (neutral ? x.neutralLabel : x.label) : id;
      },
      brandChip: (id) => {
        const x = brands.get(id);
        return x ? (neutral ? x.neutralLabel : x.chip) : id;
      },
      period,
      setPeriod,
      theme,
      setTheme,
      inPeriod: <T extends object>(o: T) => {
        const over = (o as { byPeriod?: Record<string, Partial<T>> })
          .byPeriod?.[period];
        return over ? { ...o, ...over } : o;
      },
      periodLabel:
        period === bundle.scenario.defaultPeriod
          ? "last 14 days"
          : "1 Aug – 12 Nov",
      actionState: (a) => {
        const s = decisions[a.id];
        if (s)
          return { state: s, date: demoDay(bundle), by: "Group Executive" };
        return { state: a.state, date: a.stateDate };
      },
      decide: (id, state) => setDecisions((d) => ({ ...d, [id]: state })),
      askOpen,
      askQuestion,
      openAsk: (q) => {
        setAskQuestion(q ?? "");
        setAskOpen(true);
      },
      closeAsk: () => setAskOpen(false),
      drawer,
      setDrawer,
      page,
    };
  }, [
    bundle,
    neutral,
    period,
    setPeriod,
    theme,
    setTheme,
    decisions,
    askOpen,
    askQuestion,
    drawer,
    page,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

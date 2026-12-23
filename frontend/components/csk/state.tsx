"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import type { Bundle } from "@/lib/csk/types";

export type Choice = "act" | "knew" | "leave";
type Theme = "light" | "dark";
type Csk = {
  b: Bundle;
  theme: Theme;
  setTheme: (t: Theme) => void;
  choices: Record<string, Choice>;
  choose: (id: string, c: Choice) => void;
};

const Ctx = createContext<Csk | null>(null);

export function useCsk() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCsk outside CskProvider");
  return v;
}

function save(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // storage blocked: the choice lasts until the page is reloaded
  }
}

/** Theme and the room's choices, kept in this browser session only. */
export function CskProvider({
  bundle,
  children,
}: {
  bundle: Bundle;
  children: ReactNode;
}) {
  const [theme, setT] = useState<Theme>("light");
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  useEffect(() => {
    try {
      const t =
        new URLSearchParams(window.location.search).get("theme") ??
        sessionStorage.getItem("csk-theme");
      if (t === "dark" || t === "light") setT(t);
      setChoices(JSON.parse(sessionStorage.getItem("csk-choices") ?? "{}"));
    } catch {
      // storage blocked: keep the defaults
    }
  }, []);
  return (
    <Ctx.Provider
      value={{
        b: bundle,
        theme,
        setTheme: (t) => {
          setT(t);
          save("csk-theme", t);
        },
        choices,
        choose: (id, c) =>
          setChoices((old) => {
            const next = { ...old };
            if (next[id] === c) delete next[id];
            else next[id] = c;
            save("csk-choices", JSON.stringify(next));
            return next;
          }),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

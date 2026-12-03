"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { C } from "../primitives";
import { BODY_GREY, PRIMARY, TEXT_BUTTON } from "./kit";

/**
 * NW-D120 correct-and-learn: "Flag as wrong" opens a small inline form (a reason and free text). Each correction is
 * appended to corrections.json in this browser session; §4.8 counts them. Nothing is sent and nothing is retrained.
 */
export const REASONS = [
  "Wrong outcome",
  "Not vulnerable",
  "Not a complaint",
  "Not our customer",
  "Other",
] as const;

export type Correction = {
  at: string;
  target: string;
  reason: (typeof REASONS)[number];
  note: string;
};

const KEY = "lisn.natwest.cco.corrections.json";

type Store = { items: Correction[]; add: (c: Correction) => void };
const Ctx = createContext<Store>({ items: [], add: () => {} });

export function CorrectionsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Correction[]>([]);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as Correction[]);
    } catch {
      /* session storage unavailable: keep the list in memory */
    }
  }, []);
  const add = useCallback((c: Correction) => {
    setItems((xs) => {
      const next = [...xs, c];
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* in memory only */
      }
      return next;
    });
  }, []);
  return <Ctx.Provider value={{ items, add }}>{children}</Ctx.Provider>;
}

export const useCorrections = () => useContext(Ctx);

/** The text button alone; `onOpen` lets a parent (the heatmap) show the form elsewhere. */
export function FlagButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      data-testid="flag-wrong"
      style={{ ...TEXT_BUTTON, fontSize: 12.5, padding: "2px 0" }}
      onClick={onOpen}
    >
      Flag as wrong
    </button>
  );
}

export function FlagForm({
  target,
  onDone,
}: {
  target: string;
  onDone: () => void;
}) {
  const { add } = useCorrections();
  const [reason, setReason] = useState<Correction["reason"] | null>(null);
  const [note, setNote] = useState("");
  return (
    <div
      data-testid="flag-form"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        border: `1px solid ${C.borderLight}`,
        borderRadius: 10,
        padding: "10px 12px",
        background: C.cardAlt,
      }}
    >
      <span style={{ ...BODY_GREY, color: C.text }}>
        Flag as wrong: {target}
      </span>
      <fieldset
        aria-label="Reason"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          border: "none",
          margin: 0,
          padding: 0,
        }}
      >
        {REASONS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={reason === r}
            onClick={() => setReason(r)}
            style={{
              fontSize: 12.5,
              borderRadius: 999,
              padding: "3px 10px",
              cursor: "pointer",
              border: `1px solid ${reason === r ? C.brand : C.borderLight}`,
              background: reason === r ? C.brand : "transparent",
              color: reason === r ? "#fff" : C.textSec,
            }}
          >
            {r}
          </button>
        ))}
      </fieldset>
      <input
        aria-label="What is wrong"
        placeholder="What is wrong (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        style={{
          fontSize: 13,
          padding: "6px 8px",
          borderRadius: 8,
          border: `1px solid ${C.borderLight}`,
          background: C.card,
          color: C.text,
        }}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          style={{ ...PRIMARY, opacity: reason ? 1 : 0.5 }}
          disabled={!reason}
          onClick={() => {
            if (!reason) return;
            add({ at: new Date().toISOString(), target, reason, note });
            onDone();
          }}
        >
          Save correction
        </button>
        <button type="button" style={TEXT_BUTTON} onClick={onDone}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/** Button plus its form inline, for a block or a row. */
export function FlagWrong({ target }: { target: string }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <FlagForm target={target} onDone={() => setOpen(false)} />
  ) : (
    <FlagButton onOpen={() => setOpen(true)} />
  );
}

"use client";

import { Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { AskIntent } from "@/lib/natwest-bb/types";

import { useBB } from "./state";
import { Layer, QuoteCard } from "./ui";

const norm = (t: string) =>
  ` ${t.toLowerCase().replace(/[^a-z0-9' ]+/g, " ")} `.replace(/\s+/g, " ");

/** A door named in the question outweighs generic words like "complaints". */
const BRANDS = ["mettle", "tyl", "freeagent", "natwest"];

/** Keyword match to the closest prepared question. No model call, no network. */
function match(q: string, intents: AskIntent[]): AskIntent | null {
  const t = norm(q);
  const exact = intents.find((i) => norm(i.question) === t);
  if (exact) return exact;
  let best: AskIntent | null = null;
  let score = 0;
  for (const i of intents) {
    const s =
      i.keywords.reduce(
        (n, k) => n + (t.includes(` ${k} `) ? k.split(" ").length + 1 : 0),
        0,
      ) +
      BRANDS.filter((br) => t.includes(` ${br} `) && i.keywords.includes(br))
        .length *
        3;
    if (s > score) {
      best = i;
      score = s;
    }
  }
  return score >= (best?.layer === "synthetic" ? 4 : 2) ? best : null;
}

function pageOf(path: string) {
  if (path.endsWith("/pattern/a")) return "a";
  if (path.endsWith("/pattern/b")) return "b";
  if (path.endsWith("/register")) return "register";
  return "brief";
}

function Answer({ i }: { i: AskIntent }) {
  return (
    <div className="askans" data-testid="ask-answer">
      <div className="panel-h">
        <div style={{ fontWeight: 700 }}>{i.question}</div>
        <Layer layer={i.layer} />
      </div>
      <div style={{ fontSize: 18 }}>{i.answer}</div>
      {i.points.length ? (
        <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
          {i.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : null}
      {i.quotes.length ? (
        <div className="grid2">
          {i.quotes.map((q) => (
            <QuoteCard key={q.url + q.text} q={q} />
          ))}
        </div>
      ) : null}
      <div className="xs muted">Built from: {i.builtFrom}.</div>
      {i.link ? (
        <Link
          href={i.link}
          className="btn small"
          style={{ alignSelf: "flex-start" }}
        >
          Open
        </Link>
      ) : null}
    </div>
  );
}

/**
 * Ask LiSN (NW-D130): type in the bar under the header; a panel drops down with the answer and the prepared questions.
 * Real answers come from the crawl and the fixed documents; the rest are tagged Synthetic example.
 */
export function AskBar() {
  const { b } = useBB();
  const path = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset on navigation only
  useEffect(() => {
    setAsked(null);
    setText("");
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!b.ask.shown) return null;
  const intents = b.ask.intents;
  const first = b.ask.pages[pageOf(path)] ?? b.ask.pages.brief;
  const sugg = [
    ...first,
    ...intents.map((i) => i.id).filter((id) => !first.includes(id)),
  ]
    .map((id) => intents.find((i) => i.id === id))
    .filter((i): i is AskIntent => Boolean(i))
    .sort(
      (x, y) =>
        Number(x.layer === "synthetic") - Number(y.layer === "synthetic"),
    );
  const hit = asked ? match(asked, intents) : null;
  const ask = (q: string) => {
    setText(q);
    setAsked(q);
    setOpen(true);
  };
  return (
    <div className="askwrap">
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) ask(text);
          else setOpen(true);
        }}
      >
        <Sparkles size={18} className="spark" aria-hidden="true" />
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Ask LiSN about this brief"
          aria-label="Ask LiSN about this brief"
        />
        <button type="submit" className="send" aria-label="Ask">
          <Send size={16} />
        </button>
      </form>
      {open ? (
        <>
          <button
            type="button"
            className="askdrop-bg"
            aria-label="Close Ask LiSN"
            onClick={() => setOpen(false)}
          />
          <section className="askdrop" aria-label="Ask LiSN">
            <div className="askdrop-h">
              <span>
                <Sparkles size={16} className="spark" aria-hidden="true" />{" "}
                <b>Ask LiSN</b>
              </span>
              <button
                type="button"
                className="iconbtn"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            {asked ? (
              hit ? (
                <Answer i={hit} />
              ) : (
                <div className="askans">
                  <div style={{ fontWeight: 700 }}>{asked}</div>
                  <div>
                    LiSN has no prepared answer for that in this demo. Try one
                    of the questions below.
                  </div>
                </div>
              )
            ) : null}
            <div className="ia-t">Questions you can ask</div>
            <div className="askgrid">
              {sugg.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="sugg"
                  onClick={() => ask(s.question)}
                >
                  {s.question}
                  {s.layer === "synthetic" ? (
                    <>
                      {" "}
                      <Layer layer="synthetic" />
                    </>
                  ) : null}
                </button>
              ))}
            </div>
            <div className="xs muted">
              Prepared from the crawl (7 Nov to 7 Dec 2026) and the published
              documents; synthetic answers are marked. No live model call.
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

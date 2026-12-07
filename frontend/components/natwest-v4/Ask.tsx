"use client";

import { Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { COPY } from "@/lib/natwest-v4/copy";
import type { AskIntent, Layer } from "@/lib/natwest-v4/types";

import { PictureView } from "./Pictures";
import { PromiseGrid } from "./PromiseGrid";
import { useV3 } from "./state";
import { BarRow, LayerChip, QuoteCard } from "./ui";

/** Keyword match to the closest prepared question. No model call, no network. */
export function matchIntent(q: string, intents: AskIntent[]): AskIntent | null {
  const t = q.toLowerCase().replace(/[^a-z0-9' ]+/g, " ");
  const exact = intents.find(
    (i) =>
      i.question
        .toLowerCase()
        .replace(/[^a-z0-9' ]+/g, " ")
        .trim() === t.trim(),
  );
  if (exact) return exact;
  let best: AskIntent | null = null;
  let score = 0;
  for (const i of intents) {
    const s = i.keywords.reduce(
      (n, k) => n + (` ${t} `.includes(` ${k} `) ? k.split(" ").length + 1 : 0),
      0,
    );
    if (s > score) {
      best = i;
      score = s;
    }
  }
  return score >= 2 ? best : null;
}

function Answer({ intent }: { intent: AskIntent }) {
  const { b, pattern, brandChip } = useV3();
  const path = usePathname() ?? "";
  const pid = path.includes("/pattern/") ? path.split("/").pop() : null;
  const current = pid ? pattern(pid) : null;
  let sentence = intent.answer;
  let layer: Layer = intent.layer ?? "internal";
  let body: React.ReactNode = null;
  let link = intent.link;
  const brandCols = b.bank.brands.map((x) => ({
    id: x.id,
    label: brandChip(x.id),
  }));

  if (intent.show.startsWith("step:")) {
    const key = intent.show.slice(5);
    const story = current ? b.stories[current.id] : b.stories.p01;
    const step = story.steps.find((s) => s.key === key) ?? story.steps[0];
    sentence = step.headline;
    layer = step.layer;
    body = <PictureView p={step.picture} />;
    link = `/signal-brief-v4/pattern/${current?.id ?? "p01"}?step=${step.key}`;
  } else if (
    intent.show === "grid_row:current" ||
    intent.show === "grid_row:clear"
  ) {
    const promiseId =
      intent.show === "grid_row:clear"
        ? "clear"
        : (current?.promiseId ?? "works");
    const row = b.grids.brand.find((r) => r.promiseId === promiseId);
    if (intent.show === "grid_row:current" && row) {
      const strained = row.cells.filter(
        (c) => c.state === "strain" || c.state === "building",
      );
      sentence = `${row.label}: ${strained.map((c) => `${c.label.toLowerCase()} in ${brandChip(c.col)}`).join(", ") || "quiet in every brand"}.`;
      const ids = [...new Set(strained.flatMap((c) => c.patternIds))];
      link = ids[0] ? `/signal-brief-v4/pattern/${ids[0]}` : null;
    }
    body = (
      <>
        <PromiseGrid
          rows={b.grids.brand}
          columns={brandCols}
          onlyRow={promiseId}
        />
        {intent.bars ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {intent.bars.map((r) => (
              <BarRow
                key={r.label}
                label={r.label}
                value={r.value}
                max={30}
                accent={r.accent}
              />
            ))}
            <div className="xs muted">Association, not proof of cause.</div>
          </div>
        ) : null}
      </>
    );
  } else if (intent.show.startsWith("patterns:")) {
    const ids =
      intent.show === "patterns:breaking"
        ? b.columns.breaking
        : intent.show.slice(9).split(",");
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {ids.map((id) => {
          const p = pattern(id);
          return (
            <div key={id} className="tile">
              <div style={{ fontWeight: 600 }}>
                {p.detail === "full" ? (
                  <Link href={`/signal-brief-v4/pattern/${id}`}>{p.title}</Link>
                ) : (
                  p.title
                )}
              </div>
              <div className="small muted">{p.rowText}</div>
              <div className="chips">
                <LayerChip layer={p.layer} />
              </div>
            </div>
          );
        })}
      </div>
    );
  } else if (intent.show === "app_reviews") {
    body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {(intent.quotes ?? []).map((q) => (
          <QuoteCard key={q.text} q={q} />
        ))}
        <div className="chips small">
          <Link href="/signal-brief-v4/pattern/p01">
            {pattern("p01").title}
          </Link>
        </div>
      </div>
    );
  } else if (intent.show === "p09") {
    const p = pattern("p09");
    body = (
      <div className="tile">
        <div style={{ fontWeight: 600 }}>{p.title}</div>
        <span className="pill">{p.pill}</span>
        <div className="small">{p.statusLine}</div>
      </div>
    );
  } else if (intent.show === "since_yesterday") {
    const sy = b.sinceYesterday;
    body = (
      <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
        {sy.newNeedsYou.map((pid) => (
          <li key={pid}>
            New, needs you:{" "}
            <Link href={`/signal-brief-v4/pattern/${pid}`}>
              {pattern(pid).title}
            </Link>
          </li>
        ))}
        {sy.ownerUpdates.map((u) => (
          <li key={u.patternId}>
            Owner update: {pattern(u.patternId).title} — {u.text}
          </li>
        ))}
      </ul>
    );
  } else if (intent.show === "decisions") {
    body = (
      <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
        {b.decisionsStrip.map((r) => (
          <li key={r.date + r.who}>
            {r.dateLabel} · {r.who}: {r.decision}.{" "}
            <span className="muted">{r.next}.</span>
          </li>
        ))}
      </ul>
    );
  } else if (intent.show === "phase1") {
    body = (
      <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
        <li>
          Public reviews and posts; contact summaries; complaints log; survey
          comments
        </li>
        <li>
          What customer groups do next: log-ins, calls, branch visits, balances,
          missed payments, closures, switching
        </li>
        <li>
          A few known dates: incidents, rate changes, campaigns, app versions
        </li>
        <li>The owner names the change</li>
      </ul>
    );
  }
  return (
    <div className="askans">
      <div className="panel-h">
        <div style={{ fontWeight: 700 }}>{intent.question}</div>
        <LayerChip layer={layer} />
      </div>
      <div style={{ fontSize: 18 }}>{sentence}</div>
      {body}
      <div className="xs muted">
        Built from: {intent.builtFrom} {COPY.frame.builtFromSuffix}
      </div>
      {link ? (
        <Link
          href={link}
          className="btn small"
          style={{ alignSelf: "flex-start" }}
        >
          Open
        </Link>
      ) : null}
    </div>
  );
}

const VIEW_NAME: Record<string, string> = {
  brief: COPY.brief.title,
  retail: COPY.retail.title,
  cards: COPY.cards.title,
  pattern: "Pattern",
  actions: COPY.frame.actions,
  more: COPY.retail.more,
};

/**
 * Ask LisN as on the v1 Head of CX screen: type in the bar under the header; a panel drops down beneath it with the
 * answer on top and every prepared question for this view below, in two columns. Keyword match only, no model call.
 */
export function AskBar() {
  const { b, askOpen, askQuestion, openAsk, closeAsk, page, period, pattern } =
    useV3();
  const path = usePathname() ?? "";
  const [text, setText] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!askOpen) return;
    inputRef.current?.focus();
    if (askQuestion) {
      setText(askQuestion);
      setAsked(askQuestion);
    }
  }, [askOpen, askQuestion]);
  useEffect(() => {
    if (!askOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAsk();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [askOpen, closeAsk]);
  // A new page starts with a fresh answer.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset on navigation only
  useEffect(() => {
    setAsked(null);
    setText("");
  }, [path]);
  const first = b.askPages[page] ?? b.askPages.brief;
  const sugg = [
    ...first,
    ...b.ask.map((i) => i.id).filter((id) => !first.includes(id)),
  ].map((n) => b.ask.find((i) => i.id === n) as AskIntent);
  const hit = asked ? matchIntent(asked, b.ask) : null;
  const pid = page === "pattern" ? path.split("/").pop() : null;
  const viewName = pid
    ? (pattern(pid)?.title ?? VIEW_NAME.pattern)
    : VIEW_NAME[page];
  const periodLabel =
    b.scenario.periods.find((p) => p.id === period)?.label ?? "";
  const ask = (q: string) => {
    setText(q);
    setAsked(q);
  };
  return (
    <div className="askwrap">
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) ask(text);
          openAsk();
        }}
      >
        <Sparkles size={18} className="spark" aria-hidden="true" />
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => {
            if (!askOpen) openAsk();
          }}
          placeholder={COPY.frame.askPlaceholder}
          aria-label={COPY.frame.askPlaceholder}
        />
        <button type="submit" className="send" aria-label="Ask">
          <Send size={16} />
        </button>
      </form>
      {askOpen ? (
        <>
          <button
            type="button"
            className="askdrop-bg"
            aria-label="Close Ask LiSN"
            onClick={closeAsk}
          />
          <section className="askdrop" aria-label="Ask LiSN">
            <div className="askdrop-h">
              <span>
                <Sparkles size={16} className="spark" aria-hidden="true" />{" "}
                <b>Ask LiSN</b>
                <span className="muted">
                  {" "}
                  · {viewName} · {periodLabel}
                </span>
              </span>
              <button
                type="button"
                className="iconbtn"
                onClick={closeAsk}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            {asked ? (
              hit ? (
                <Answer intent={hit} />
              ) : (
                <div className="askans">
                  <div style={{ fontWeight: 700 }}>{asked}</div>
                  <div>{COPY.ask.noMatch}</div>
                  <div className="chips">
                    {first.map((n) => {
                      const i = b.ask.find((x) => x.id === n) as AskIntent;
                      return (
                        <button
                          key={n}
                          type="button"
                          className="sugg"
                          onClick={() => ask(i.question)}
                        >
                          {i.question}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
            ) : null}
            <div className="ia-t">{COPY.ask.suggested}</div>
            <div className="askgrid">
              {sugg.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="sugg"
                  onClick={() => ask(s.question)}
                >
                  {s.question}
                </button>
              ))}
            </div>
            <div className="xs muted">
              {COPY.ask.small} Prepared from this view&apos;s data for the
              selected period; no live model call.
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { COPY } from "@/lib/natwest-v3/copy";
import type { Bundle } from "@/lib/natwest-v3/types";

import { AskPanel } from "./Ask";
import { Drawers } from "./Drawers";
import { useV3, V3Provider } from "./state";
import { V3_CSS } from "./styles";

/** Keys 1–8 jump to the eight beats of the four-minute script (02 §3); R resets to the top of the brief. */
const BEATS: Record<string, string> = {
  "1": "/signal-brief#brief",
  "2": "/signal-brief#promises",
  "3": "/signal-brief/business/retail",
  "4": "/signal-brief/pattern/p01?step=since",
  "5": "/signal-brief/pattern/p01?step=do",
  "6": "/signal-brief/pattern/p01?step=next",
  "7": "/signal-brief/pattern/p02?step=do&ask=2",
  "8": "/signal-brief#stable",
};

/** The root layout scrolls <body>, not the window. */
function toTop() {
  document.body.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}

function DemoKeys() {
  const router = useRouter();
  const { openAsk, closeAsk, setDrawer } = useV3();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        t.closest("input,textarea,select,[contenteditable=true]") ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "r") {
        closeAsk();
        setDrawer(null);
        router.push("/signal-brief");
        toTop();
        return;
      }
      const href = BEATS[k];
      if (!href) return;
      closeAsk();
      setDrawer(null);
      router.push(href);
      if (k === "7")
        setTimeout(
          () => openAsk("Where is 'Clear and upfront' under strain?"),
          250,
        );
      if (href.includes("#")) {
        setTimeout(
          () =>
            document
              .getElementById(href.split("#")[1])
              ?.scrollIntoView({ block: "start" }),
          120,
        );
      } else {
        toTop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, openAsk, closeAsk, setDrawer]);
  return null;
}

function Header() {
  const { b, period, setPeriod, openAsk } = useV3();
  const neutral = b.bank.displayMode === "neutral";
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <div className="hdr-l">
          <Link
            href="/role-based/natwest_bank"
            className="iconbtn"
            title={COPY.frame.backToRoles}
            aria-label={COPY.frame.backToRoles}
          >
            ←
          </Link>
          <Link href="/signal-brief" style={{ textDecoration: "none" }}>
            {b.scenario.productName}
          </Link>
        </div>
        <div className="hdr-c">
          {neutral ? b.bank.groupLabel.neutral : b.scenario.headerCentre} ·{" "}
          {b.scenario.todayLabel}
        </div>
        <div className="hdr-r">
          {/* biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset */}
          <div className="seg" role="group" aria-label="Period">
            {b.scenario.periods.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={period === p.id}
                onClick={() => setPeriod(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Link href="/signal-brief/actions" className="navlink">
            {COPY.frame.actions}
          </Link>
          <button
            type="button"
            className="askbox"
            onClick={() => openAsk()}
            aria-label={COPY.frame.askPlaceholder}
          >
            <span aria-hidden="true">⌕</span> {COPY.frame.askPlaceholder}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { b, setDrawer, page } = useV3();
  const path = usePathname() ?? "";
  const pid = page === "pattern" ? path.split("/").pop() : null;
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <p>{b.scenario.footer}</p>
        {pid ? (
          <button
            type="button"
            className="linkbtn"
            onClick={() => setDrawer({ kind: "why", patternId: pid })}
          >
            {COPY.frame.why}
          </button>
        ) : null}
        <button
          type="button"
          className="linkbtn"
          onClick={() => setDrawer({ kind: "how" })}
        >
          {COPY.frame.how}
        </button>
      </div>
    </footer>
  );
}

export function V3Frame({
  bundle,
  children,
}: {
  bundle: Bundle;
  children: ReactNode;
}) {
  return (
    <div className="v3">
      <style>{V3_CSS}</style>
      <V3Provider bundle={bundle}>
        <div className="banner">{bundle.scenario.banner}</div>
        <Header />
        <main>
          <div className="wrap">{children}</div>
        </main>
        <Footer />
        <AskPanel />
        <Drawers />
        <DemoKeys />
      </V3Provider>
    </div>
  );
}

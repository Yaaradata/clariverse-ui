"use client";

import {
  Activity,
  ArrowLeft,
  CreditCard,
  Headphones,
  Landmark,
  ListChecks,
  Moon,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

import { COPY } from "@/lib/natwest-v3/copy";
import type { Bundle } from "@/lib/natwest-v3/types";

import { AskBar } from "./Ask";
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

/**
 * Left sidebar, built like the v1 Head of CX one (NatWest Shell): a sticky column beside the page, 72px with icons, 280px
 * with labels while the cursor is over it; the page moves over as it opens. "Back to roles" sits at the foot (NW-D102).
 */
function Rail() {
  const path = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const items: [string, string, ReactNode][] = [
    ["/signal-brief", COPY.brief.title, <Activity key="a" size={16} />],
    [
      "/signal-brief/business/retail",
      COPY.retail.title,
      <Landmark key="l" size={16} />,
    ],
    [
      "/signal-brief/product/cards",
      COPY.cards.title,
      <CreditCard key="c" size={16} />,
    ],
    [
      "/signal-brief/actions",
      COPY.frame.actions,
      <ListChecks key="k" size={16} />,
    ],
  ];
  return (
    <aside
      className={`rail${open ? " open" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <div className="rail-brand">
        <span className="rail-logo">
          <Headphones size={17} />
        </span>
        {open ? (
          <div>
            <div className="rail-name">LisN</div>
            <div className="rail-sub">
              NatWest Group · Customer Signal Brief
            </div>
          </div>
        ) : null}
      </div>
      <nav aria-label="LisN screens" className="rail-nav">
        {items.map(([href, label, icon]) => (
          <Link
            key={href}
            href={href}
            title={label}
            aria-label={label}
            aria-current={path === href ? "page" : undefined}
          >
            {icon}
            {open ? <span>{label}</span> : null}
          </Link>
        ))}
      </nav>
      <Link
        href="/role-based/natwest_bank"
        className="rail-back"
        data-testid="back-to-roles"
        title={COPY.frame.backToRoles}
        aria-label={COPY.frame.backToRoles}
      >
        <ArrowLeft size={16} />
        {open ? <span>{COPY.frame.backToRoles}</span> : null}
      </Link>
    </aside>
  );
}

function Header() {
  const { b, period, setPeriod, theme, setTheme } = useV3();
  const neutral = b.bank.displayMode === "neutral";
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <div className="hdr-l">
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
          <button
            type="button"
            className="themebtn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}{" "}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </div>
      <div className="wrap askbar">
        <AskBar />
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
    <V3Provider bundle={bundle}>
      <Themed>{children}</Themed>
    </V3Provider>
  );
}

function Themed({ children }: { children: ReactNode }) {
  const { b, theme } = useV3();
  return (
    <div className="v3" data-theme={theme}>
      <style>{V3_CSS}</style>
      {/* Shared chart gradients, referenced as url(#v3-…) by every chart on the page. */}
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="v3-area-accent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="v3-area-cyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="v3-bar-accent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent2)" />
          </linearGradient>
          <linearGradient id="v3-bar-cyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0.35" />
          </linearGradient>
        </defs>
      </svg>
      <div className="layout">
        <Rail />
        <div className="shell">
          <div className="banner">{b.scenario.banner}</div>
          <Header />
          <main>
            <div className="wrap">{children}</div>
          </main>
          <Footer />
        </div>
      </div>
      <Drawers />
      <DemoKeys />
    </div>
  );
}

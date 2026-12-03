import { CcoView } from "@/components/natwest-pulse/CcoView";
import { CoverageLine } from "@/components/natwest-pulse/cco/CoverageLine";
import { Shell } from "@/components/natwest-pulse/Shell";
import type { CcoFile } from "@/lib/natwest-pulse/cco";
import { loadBundle, loadCco } from "@/lib/natwest-pulse/load";
import { shellProps } from "@/lib/natwest-pulse/shellProps";
import { sliceBundle } from "@/lib/natwest-pulse/slice";

/** NW-D104 (brief v2): the Chief Customer Officer. Same skin as the Head of CX page, its own instruments. Footer as the brief gives it. */
const FOOTER =
  "Retail figures: NatWest (England and Wales), personal customers, on-topic items in the window. Royal Bank of Scotland, Ulster Bank and group companies are excluded. Public figures from the crawl dated in the research pack and from the regulators and surveys named on each tile. Every action is a recommendation routed to its owner; LisN does not execute, authorise or decide.";

export default function CcoPage() {
  const b = loadBundle();
  const cco = loadCco();
  const s = sliceBundle(b, { view: "exec" });
  const shell = shellProps(b);
  const askQuestions = Object.fromEntries(
    Object.entries(cco.periods).map(([id, x]) => [id, x.ask]),
  );
  return (
    <Shell
      {...shell}
      ask={{
        prompts: [],
        fallback:
          "I'd need your data for that. Here is what I'd look at: what to decide this week, the Consumer Duty outcomes and the Ombudsman exposure.",
      }}
      askEvidence={{}}
      askQuestions={askQuestions}
      title="Chief Customer Officer"
      subtitle="What to decide, where we stand, what it is costing."
      view="cco"
      railActive={0}
      periods={s.periods}
      footer={
        <>
          {FOOTER} Data frozen{" "}
          <span data-testid="freeze">Friday 13 November 2026, 07:45 GMT</span>.
        </>
      }
    >
      <CoverageLine lines={coverage(cco)} fallback={s.periods.default} />
      <CcoView b={s} cco={cco} />
    </Shell>
  );
}

/** NW-D118: the coverage line per window. */
function coverage(cco: CcoFile): Record<string, string> {
  return Object.fromEntries(
    Object.entries(cco.periods).map(([id, x]) => [id, x.coverage.line]),
  );
}

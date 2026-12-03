import { CcoView } from "@/components/natwest-pulse/CcoView";
import { Shell } from "@/components/natwest-pulse/Shell";
import { loadBundle, loadCco } from "@/lib/natwest-pulse/load";
import { shellProps } from "@/lib/natwest-pulse/shellProps";
import { sliceBundle } from "@/lib/natwest-pulse/slice";

/** NW-D104: the Chief Customer Officer, built from the Head of Customer Experience page's components only. */
const FOOTER =
  "Retail figures: NatWest (England and Wales), personal customers, on-topic items in the window. Royal Bank of Scotland, Ulster Bank and group companies are excluded. Public figures are from the crawl dated in the research pack; regulatory rules as published by the FCA, the PSR and the Financial Ombudsman Service. Every action is a recommendation routed to its owner; LisN does not execute, authorise or decide.";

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
          "I'd need your data for that. Here is what I'd look at: decisions that need you, the Consumer Duty outcomes and the Financial Ombudsman watch.",
      }}
      askEvidence={{}}
      askQuestions={askQuestions}
      title="Chief Customer Officer"
      subtitle="Decisions first, then the outcomes evidence, then where it is coming from."
      view="cco"
      railActive={0}
      periods={s.periods}
      footer={
        <>
          {FOOTER} Data frozen{" "}
          <span data-testid="freeze">
            {b.meta.brief_label}, {b.meta.brief_time}
          </span>
          .
        </>
      }
    >
      <CcoView b={s} cco={cco} />
    </Shell>
  );
}

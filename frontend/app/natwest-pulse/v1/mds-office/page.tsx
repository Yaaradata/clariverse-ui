import { CoverageLine } from "@/components/natwest-pulse/cco/CoverageLine";
import { MdView } from "@/components/natwest-pulse/MdView";
import { Shell } from "@/components/natwest-pulse/Shell";
import { loadBundle, loadCco } from "@/lib/natwest-pulse/load";
import { shellProps } from "@/lib/natwest-pulse/shellProps";
import { sliceBundle } from "@/lib/natwest-pulse/slice";

/** One view for the MD's office and the Head of CX (30 Sep review); /head-cx renders the same page. */
export default function MdsOfficePage() {
  const b = loadBundle();
  return (
    <Shell
      {...shellProps(b)}
      title="Head of Customer Experience"
      subtitle="The pulse first, then today's morning brief, product by product."
      view="mds-office"
      periods={sliceBundle(b, { view: "exec" }).periods}
    >
      {/* NW-D118: the same coverage line as the Chief Customer Officer page. */}
      <CoverageLine
        lines={Object.fromEntries(
          Object.entries(loadCco().periods).map(([id, x]) => [
            id,
            x.coverage.line,
          ]),
        )}
        fallback={b.periods.default}
      />
      <MdView b={sliceBundle(b, { view: "exec" })} />
    </Shell>
  );
}

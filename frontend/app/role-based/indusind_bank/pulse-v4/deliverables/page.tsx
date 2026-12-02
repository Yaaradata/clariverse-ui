import { DeliverablesLedger } from "@/components/indusind-v4/DeliverablesLedger";
import { ServicePromiseView } from "@/components/indusind-v4/ServicePromiseView";
import { Shell } from "@/components/indusind-v4/Shell";
import { loadBundle } from "@/lib/indusind-v4/load";
import { shellProps } from "@/lib/indusind-v4/shellProps";
import { sliceBundle } from "@/lib/indusind-v4/slice";

export default function DeliverablesPage() {
  const b = loadBundle();
  const sliced = sliceBundle(b, { view: "deliverables" });
  return (
    <Shell
      {...shellProps(b)}
      sampleRows={b.periods.scale.sample_rows}
      title="Are we meeting our deliverables?"
      subtitle="Deliverables ledger · By product · Escalation ladder · Transparency gap · Cure watch · Disputes"
      drill
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <DeliverablesLedger b={sliced} />
        <ServicePromiseView b={sliced} />
      </div>
    </Shell>
  );
}

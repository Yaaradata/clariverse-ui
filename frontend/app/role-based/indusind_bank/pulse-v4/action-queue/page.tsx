import { ActionQueue } from "@/components/indusind-v4/ActionQueue";
import { Shell } from "@/components/indusind-v4/Shell";
import { loadBundle } from "@/lib/indusind-v4/load";
import { shellProps } from "@/lib/indusind-v4/shellProps";
import { sliceBundle } from "@/lib/indusind-v4/slice";

export default function ActionQueuePage() {
  const b = loadBundle();
  return (
    <Shell
      {...shellProps(b)}
      sampleRows={b.periods.scale.sample_rows}
      title="Action queue: escalation email triage"
      subtitle="20 example escalation emails · six groups · replies a person approves"
      drill
    >
      <ActionQueue b={sliceBundle(b, { view: "action-queue" })} />
    </Shell>
  );
}

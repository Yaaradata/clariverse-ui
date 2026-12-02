import { Glossary } from "@/components/indusind-v4/Glossary";
import { Shell } from "@/components/indusind-v4/Shell";
import { loadBundle } from "@/lib/indusind-v4/load";
import { shellProps } from "@/lib/indusind-v4/shellProps";

/** B11 item 10: the terms used on every screen, in one place. */
export default function GlossaryPage() {
  const b = loadBundle();
  return (
    <Shell
      {...shellProps(b)}
      title="Glossary"
      subtitle="The words on these screens, in one line each."
    >
      <Glossary />
    </Shell>
  );
}

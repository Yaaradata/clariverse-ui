import { Suspense } from "react";

import { Brief } from "@/components/natwest-v3/Brief";

export default function GroupExecutiveBrief() {
  return (
    <Suspense>
      <Brief />
    </Suspense>
  );
}

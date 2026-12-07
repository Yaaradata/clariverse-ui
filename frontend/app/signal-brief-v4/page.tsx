import { Suspense } from "react";

import { Brief } from "@/components/natwest-v4/Brief";

export default function GroupExecutiveBrief() {
  return (
    <Suspense>
      <Brief />
    </Suspense>
  );
}

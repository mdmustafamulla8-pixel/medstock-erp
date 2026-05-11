import { PageLoader } from "@/components/LoadingSpinner";
import { Suspense } from "react";

// Settings page stub - will be implemented in a page task
export function SettingsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <div className="p-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configuration options coming soon.
          </p>
        </div>
      </div>
    </Suspense>
  );
}

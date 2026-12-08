"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { storageAvailable } from "@/lib/storage-status";

/**
 * A warning bar over every page while Cloud Storage is refused for billing, so a failed upload or a
 * missing thumbnail isn't mistaken for a dashboard bug. Checked once per page load.
 */
export function StorageStatus() {
  const [down, setDown] = useState(false);

  useEffect(() => {
    let active = true;
    storageAvailable().then((ok) => active && setDown(!ok));
    return () => {
      active = false;
    };
  }, []);

  if (!down) return null;
  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-lg border border-warn-line bg-warn-soft px-4 py-3 text-sm text-warn-ink"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
      <p>
        <span className="font-semibold">File storage isn&apos;t answering (Firebase billing).</span> Thumbnail and AR
        uploads are paused, and uploaded files and try-ons won&apos;t load in the app. Everything else works. The
        project owner can fix it by upgrading Firebase to the Blaze plan.
      </p>
    </div>
  );
}

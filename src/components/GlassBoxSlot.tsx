import { lazy, Suspense, useEffect, useState } from "react";

const GalleryGlassBox = lazy(() =>
  import("./GalleryGlassBox").then((m) => ({ default: m.GalleryGlassBox })),
);

/** Loads the WebGL glass box only in the browser. */
export function GlassBoxSlot() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const fallback = <div className="h-[580px] w-full rounded-2xl border border-white/10 bg-[#09090b]" />;
  if (!mounted) return fallback;
  return (
    <Suspense fallback={fallback}>
      <div className="h-[580px] w-full" data-testid="glass-box">
        <GalleryGlassBox />
      </div>
    </Suspense>
  );
}

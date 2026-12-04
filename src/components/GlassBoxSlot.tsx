import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getShowroom } from "@/lib/avatar.functions";

const GalleryGlassBox = lazy(() =>
  import("./GalleryGlassBox").then((m) => ({ default: m.GalleryGlassBox })),
);

/** Loads the WebGL glass box only in the browser. */
export function GlassBoxSlot() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const showroom = useQuery({ queryKey: ["showroom"], queryFn: () => getShowroom(), enabled: mounted, refetchInterval: 240000 });
  const fallback = <div className="h-[580px] w-full border border-border bg-background" />;
  if (!mounted) return fallback;
  if (showroom.isPending) return fallback;
  if (!showroom.data) return <div className="flex h-[580px] items-center justify-center border border-border text-sm text-muted-foreground">Showroom temporarily unavailable.</div>;
  return (
    <Suspense fallback={fallback}>
      <div className="h-[580px] w-full" data-testid="glass-box">
        <GalleryGlassBox key={showroom.data.modelUrl} modelUrl={showroom.data.modelUrl} title={showroom.data.title} edition={showroom.data.edition} initialConfig={showroom.data.config} allowUpload={false} allowControls={false} />
      </div>
    </Suspense>
  );
}

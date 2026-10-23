import { preload } from "react-dom";
import AdventureMap from "@/features/map/AdventureMap";
import { MAP_ART_PRELOADS } from "@/features/map/preloads";
import RouteGuard from "@/features/shell/RouteGuard";

export default function MapPage() {
  // Server-rendered so the painting downloads in parallel with the JS bundle, not after the
  // client-side guard resolves. React emits these as <link rel="preload"> in <head>.
  for (const p of MAP_ART_PRELOADS) {
    preload(p.href, { as: "image", media: p.media, fetchPriority: p.fetchPriority });
  }
  return (
    <RouteGuard route={{ kind: "map" }}>
      <AdventureMap />
    </RouteGuard>
  );
}

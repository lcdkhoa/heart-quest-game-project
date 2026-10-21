import AdventureMap from "@/features/map/AdventureMap";
import RouteGuard from "@/features/shell/RouteGuard";

export default function MapPage() {
  return (
    <RouteGuard route={{ kind: "map" }}>
      <AdventureMap />
    </RouteGuard>
  );
}

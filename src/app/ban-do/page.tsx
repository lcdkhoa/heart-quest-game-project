import MapBoard from "@/features/shell/MapBoard";
import RouteGuard from "@/features/shell/RouteGuard";

export default function MapPage() {
  return (
    <RouteGuard route={{ kind: "map" }}>
      <MapBoard />
    </RouteGuard>
  );
}

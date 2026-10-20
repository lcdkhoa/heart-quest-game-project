import RouteGuard from "@/features/shell/RouteGuard";
import TreasureChest from "@/features/treasure/TreasureChest";

export default function TreasurePage() {
  return (
    <RouteGuard route={{ kind: "treasure" }}>
      <TreasureChest />
    </RouteGuard>
  );
}

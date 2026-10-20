import GateBoard from "@/features/gate/GateBoard";
import RouteGuard from "@/features/shell/RouteGuard";

export default function GatePage() {
  return (
    <RouteGuard route={{ kind: "gate" }}>
      <GateBoard />
    </RouteGuard>
  );
}

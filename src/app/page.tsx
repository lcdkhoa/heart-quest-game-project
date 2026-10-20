import RouteGuard from "@/features/shell/RouteGuard";
import WelcomeForm from "@/features/shell/WelcomeForm";

export default function Home() {
  return (
    <RouteGuard route={{ kind: "welcome" }}>
      <WelcomeForm />
    </RouteGuard>
  );
}

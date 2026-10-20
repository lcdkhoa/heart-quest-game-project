import CertificateView from "@/features/certificate/CertificateView";
import RouteGuard from "@/features/shell/RouteGuard";
import "./print.css";

export default function CertificatePage() {
  return (
    <RouteGuard route={{ kind: "certificate" }}>
      <CertificateView />
    </RouteGuard>
  );
}

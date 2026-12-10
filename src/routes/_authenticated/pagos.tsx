import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { EmptyPage } from "@/components/graduify/empty-page";

export const Route = createFileRoute("/_authenticated/pagos")({
  head: () => ({
    meta: [
      { title: "Pagos | Graduify" },
      { name: "description", content: "Pagos de Graduify, la aplicación para negocios de fotografía y paquetes de graduación." },
      { property: "og:title", content: "Pagos | Graduify" },
      { property: "og:description", content: "Pagos de Graduify para negocios de fotografía y paquetes de graduación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="Pagos" icon={Wallet} />;
}

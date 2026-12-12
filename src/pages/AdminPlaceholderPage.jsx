import PageHeader from "@/components/PageHeader.jsx";

export default function AdminPlaceholderPage({ title, subtitle = "Em breve", backTo = "/communities" }) {
  const backLabel =
    backTo === "/admin/chords"
      ? "Voltar para Cifrador"
      : backTo === "/admin/importers"
        ? "Voltar para Importers"
        : "Voltar para Comunidades";
  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      backTo={backTo}
      backLabel={backLabel}
    />
  );
}

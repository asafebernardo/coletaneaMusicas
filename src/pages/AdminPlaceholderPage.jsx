import PageHeader from "@/components/PageHeader.jsx";

export default function AdminPlaceholderPage({ title, subtitle = "Em breve", backTo = "/admin" }) {
  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      backTo={backTo}
      backLabel={backTo === "/admin" ? "Voltar para Admin" : "Voltar para Cifrador"}
    />
  );
}

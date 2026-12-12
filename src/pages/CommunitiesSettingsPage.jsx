import { CommunitySettingsPanel } from "@/pages/SettingsPage.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";

export default function CommunitiesSettingsPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader
        title="Configurações da comunidade"
        subtitle={t("Ajustes da comunidade aberta")}
        backTo="/communities"
        backLabel="Voltar para Comunidades"
      />
      <div className="space-y-5 px-4 py-4">
        <CommunitySettingsPanel />
      </div>
    </>
  );
}
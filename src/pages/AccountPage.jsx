import { useEffect, useRef, useState } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { GOOGLE_ACCOUNT_EVENT, readGoogleAccount, writeGoogleAccount } from "@/lib/googleAccount.js";
import CommunitiesMinePage from "@/pages/CommunitiesMinePage.jsx";
import AccountMembersPage from "@/pages/AccountMembersPage.jsx";
import PlansPage from "@/pages/PlansPage.jsx";
import { useWebApp } from "@/lib/webLayout.js";

const ACCOUNT_TABS = [
  { id: "account", label: "Minha conta" },
  { id: "communities", label: "Minhas comunidades" },
  { id: "members", label: "Membros e acessos" },
  { id: "plan", label: "Plano e armazenamento" },
];

export default function AccountPage({ initialTab = "account" }) {
  const { t } = useI18n();
  const web = useWebApp();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [account, setAccount] = useState(readGoogleAccount);
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [photo, setPhoto] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    const sync = () => setAccount(readGoogleAccount());
    window.addEventListener(GOOGLE_ACCOUNT_EVENT, sync);
    return () => window.removeEventListener(GOOGLE_ACCOUNT_EVENT, sync);
  }, []);

  useEffect(() => {
    setFullName(account?.fullName || account?.name || "");
    setNickname(account?.nickname || "");
    setPhoto(account?.photo || account?.picture || "");
  }, [account]);

  useEffect(() => {
    if (!web && ["communities", "members"].includes(activeTab)) setActiveTab("account");
  }, [activeTab, web]);

  const choosePhoto = (file) => {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t("Escolha um arquivo de imagem."));
      return;
    }
    if (file.size > 1024 * 1024) {
      setError(t("A foto deve ter até 1 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result || ""));
    reader.onerror = () => setError(t("Não foi possível carregar a foto."));
    reader.readAsDataURL(file);
  };

  const save = (event) => {
    event.preventDefault();
    setSaved(false);
    setError("");
    if (!account?.connected) {
      setError(t("Conecte uma conta para salvar os dados do perfil."));
      return;
    }
    try {
      const updated = writeGoogleAccount({
        ...account,
        fullName: fullName.trim(),
        nickname: nickname.trim(),
        photo,
      });
      setAccount(updated);
      setSaved(true);
    } catch {
      setError(t("Não foi possível salvar os dados da conta."));
    }
  };

  const profileContent = !account?.connected ? (
    <p className="px-4 py-3 text-sm text-ink-soft">{t("Nenhuma conta conectada neste aparelho.")}</p>
  ) : (
    <form onSubmit={save} className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
      <div className="mx-auto max-w-2xl space-y-6">
        <section className="flex items-center gap-4">
          {photo ? (
            <img src={photo} alt={t("Foto de perfil")} className="h-20 w-20 rounded-full border border-line object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-pine/10 text-2xl font-semibold text-pine">{(fullName || account.email || "U").charAt(0).toLocaleUpperCase("pt-BR")}</span>
          )}
          <div>
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(event) => choosePhoto(event.target.files?.[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} className="h-10 rounded-full border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper">{t("Alterar foto")}</button>
            <p className="mt-1 text-xs text-ink-soft">{t("Imagem de até 1 MB")}</p>
          </div>
        </section>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">{t("Nome completo")}</span>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={120} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none ring-pine focus:ring-2" autoComplete="name" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">{t("Apelido")}</span>
          <input value={nickname} onChange={(event) => setNickname(event.target.value)} maxLength={40} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none ring-pine focus:ring-2" autoComplete="nickname" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">{t("E-mail")}</span>
          <input value={account.email || ""} readOnly className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink-soft" autoComplete="email" />
        </label>

        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="text-sm font-semibold text-ink">{t("Senha")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("Sua senha é gerenciada pela conta Google conectada. O Cantavi não armazena sua senha.")}</p>
          <a href="https://myaccount.google.com/signinoptions/password" target="_blank" rel="noreferrer" className="mt-3 inline-flex h-10 items-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark">{t("Alterar senha")}</a>
        </section>

        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        {saved ? <p role="status" className="text-sm text-pine">{t("Dados da conta salvos.")}</p> : null}
        <div className="flex justify-end border-t border-line pt-4">
          <button type="submit" className="h-10 rounded-full bg-pine px-5 text-sm font-semibold text-white hover:bg-pine-dark">{t("Salvar alterações")}</button>
        </div>
      </div>
    </form>
  );

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <PageHeader title="Minha conta" subtitle="Conta e comunidades" backTo="/" backLabel="Voltar para Início" />
      <div className="flex shrink-0 items-end gap-1 overflow-x-auto border-b border-line bg-card px-3 pt-2" role="tablist" aria-label={t("Menus da conta")}>
        {ACCOUNT_TABS.filter((tab) => web || !["communities", "members"].includes(tab.id)).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`h-9 shrink-0 rounded-t-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${activeTab === tab.id ? "relative z-10 -mb-px border-x border-t border-line bg-paper text-ink" : "text-ink-soft hover:bg-paper/70 hover:text-ink"}`}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {activeTab === "account" ? profileContent : null}
        {activeTab === "communities" ? <CommunitiesMinePage embedded /> : null}
        {activeTab === "members" ? <AccountMembersPage embedded /> : null}
        {activeTab === "plan" ? <PlansPage embedded /> : null}
      </div>
    </div>
  );
}

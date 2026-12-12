import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CommunityAboutEditor from "@/components/CommunityAboutEditor.jsx";
import CommunityAboutPreview from "@/components/CommunityAboutPreview.jsx";
import CommunityCreatePreview from "@/components/CommunityCreatePreview.jsx";
import CommunityDownloadBanner from "@/components/CommunityDownloadBanner.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { CommunitySettingsPanel } from "@/pages/SettingsPage.jsx";
import { useI18n } from "@/lib/i18n.js";
import {
  COMMUNITY_NAME_MAX,
  COMMUNITY_SIGLA_MAX,
  DEFAULT_USER_REPERTOIRE_NAME,
  DEFAULT_USER_REPERTOIRE_SIGLA,
  createCommunity,
  listCommunities,
  messageForCommunityError,
  readCommunityLogo,
  updateCommunity,
  validateCommunityIdentity,
  writeCommunityLogo,
} from "@/lib/communities.js";
import { messageForLogoError, prepareCommunityLogoDataUrl } from "@/lib/communityLogo.js";
import { useCommunitySwitcher } from "@/lib/useCommunitySwitcher.js";

const CREATE_STEPS = [
  { id: "identidade", label: "Identidade", subtitle: "Nome, sigla e logo" },
  { id: "sobre", label: "Sobre", subtitle: "Apresentação da comunidade" },
  { id: "previa", label: "Prévia", subtitle: "Tela principal e Sobre da comunidade" },
];

const EDIT_STEPS = [
  { id: "identidade", label: "Identidade", subtitle: "Nome, sigla e logo" },
  { id: "sobre", label: "Sobre", subtitle: "Apresentação da comunidade" },
  { id: "configuracoes", label: "Configurações", subtitle: "Atualização, compartilhamento e áudio" },
];

export default function CommunityCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { communityId } = useParams();
  const nameInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const existing = useMemo(
    () => (communityId ? listCommunities().find((community) => community.id === communityId) : null),
    [communityId],
  );
  const editing = Boolean(communityId);
  const [step, setStep] = useState(0);
  const [nome, setNome] = useState(existing?.nome ?? "");
  const [sigla, setSigla] = useState(existing?.sigla ?? "");
  const [logo, setLogo] = useState(() => (existing ? readCommunityLogo(existing.id) : ""));
  const [logoError, setLogoError] = useState("");
  const [sobre, setSobre] = useState(existing?.sobre ?? "");
  const [formError, setFormError] = useState("");
  const { download, cancelDownload } = useCommunitySwitcher();
  const steps = editing ? EDIT_STEPS : CREATE_STEPS;
  const current = steps[step];
  const lastStep = step === steps.length - 1;

  const goBack = () => {
    setFormError("");
    if (step === 0) {
      navigate("/communities/minhas");
      return;
    }
    setStep((value) => value - 1);
  };

  const goNext = () => {
    setFormError("");
    if (step === 0) {
      try {
        validateCommunityIdentity({ nome, sigla, ignoreId: communityId });
      } catch (error) {
        setFormError(messageForCommunityError(error));
        return;
      }
    }
    setStep((value) => Math.min(value + 1, steps.length - 1));
  };

  const onPickLogo = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setLogoError("");
    try {
      setLogo(await prepareCommunityLogoDataUrl(file));
    } catch (error) {
      setLogoError(messageForLogoError(error, t));
    }
  };

  const onCancel = () => {
    navigate("/communities/minhas");
  };

  const onSave = () => {
    setFormError("");
    try {
      validateCommunityIdentity({ nome, sigla, ignoreId: communityId });
      if (editing) {
        updateCommunity({ id: communityId, nome, sigla, sobre });
        writeCommunityLogo(communityId, logo);
      } else {
        const community = createCommunity({ nome, sigla, sobre });
        if (logo) writeCommunityLogo(community.id, logo);
      }
      navigate("/communities/minhas", { replace: true });
    } catch (error) {
      setFormError(messageForCommunityError(error));
    }
  };

  if (editing && (!existing || existing.origem !== "local")) {
    return (
      <>
        <PageHeader
          title="Editar comunidade"
          backTo="/communities/minhas"
          backLabel="Voltar para Minhas comunidades"
        />
        <p className="px-4 py-4 text-sm text-ink-soft">{t("Comunidade não encontrada.")}</p>
      </>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <PageHeader
        title={editing ? "Editar comunidade" : "Criar comunidade"}
        subtitle={t("Passo {current} de {total}", { current: step + 1, total: steps.length })}
        backTo={step === 0 ? "/communities/minhas" : undefined}
        onBack={step === 0 ? undefined : goBack}
        backLabel={step === 0 ? "Voltar para Minhas comunidades" : "Passo anterior"}
      />
      <CommunityDownloadBanner download={download} onCancel={cancelDownload} />
      <Stepper steps={steps} current={step} t={t} />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <h2 className="text-sm font-semibold text-ink">{t(current.label)}</h2>
        <p className="mt-0.5 text-xs text-ink-soft">{t(current.subtitle)}</p>

        {step === 0 ? (
          <IdentityStep
            t={t}
            nameInputRef={nameInputRef}
            logoInputRef={logoInputRef}
            nome={nome}
            setNome={setNome}
            sigla={sigla}
            setSigla={setSigla}
            logo={logo}
            setLogo={setLogo}
            logoError={logoError}
            setLogoError={setLogoError}
            onPickLogo={onPickLogo}
          />
        ) : null}

        {step === 1 ? (
          <AboutStep nome={nome} sigla={sigla} logo={logo} sobre={sobre} setSobre={setSobre} />
        ) : null}

        {step === 2 && editing ? (
          <div className="mt-4 space-y-4">
            <CommunitySettingsPanel communityId={communityId} hideLogo />
          </div>
        ) : null}

        {step === 2 && !editing ? (
          <CommunityCreatePreview nome={nome} sigla={sigla} logo={logo} sobre={sobre} />
        ) : null}

        {formError ? <p role="alert" className="mt-4 text-sm text-danger">{formError}</p> : null}
      </div>

      <div className="shrink-0 border-t border-line bg-card px-4 py-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            {t("Cancelar")}
          </button>
          <button
            type="button"
            disabled={Boolean(download)}
            onClick={lastStep ? onSave : goNext}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
          >
            {lastStep ? t(editing ? "Salvar alterações" : "Criar comunidade") : t("Próximo")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stepper({ steps, current, t }) {
  return (
    <ol className="flex gap-2 border-b border-line px-4 py-3">
      {steps.map((step, index) => (
        <li key={step.id} className="min-w-0 flex-1">
          <div className={`h-1 rounded-full ${index <= current ? "bg-pine" : "bg-line"}`} />
          <p className={`mt-1.5 truncate text-[0.65rem] font-medium ${index === current ? "text-ink" : "text-ink-soft"}`}>
            {t(step.label)}
          </p>
        </li>
      ))}
    </ol>
  );
}

function IdentityStep({
  t,
  nameInputRef,
  logoInputRef,
  nome,
  setNome,
  sigla,
  setSigla,
  logo,
  setLogo,
  logoError,
  setLogoError,
  onPickLogo,
}) {
  return (
    <div className="mt-4 space-y-3">
      <input
        ref={nameInputRef}
        className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
        value={nome}
        onChange={(event) => setNome(event.target.value)}
        placeholder={`Ex.: ${DEFAULT_USER_REPERTOIRE_NAME}`}
        aria-label={t("Nome da comunidade")}
        maxLength={COMMUNITY_NAME_MAX}
        required
      />
      <p className="text-xs text-ink-soft">{t("Até {max} caracteres.", { max: COMMUNITY_NAME_MAX })}</p>
      <input
        className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
        value={sigla}
        onChange={(event) => setSigla(event.target.value)}
        placeholder={`Sigla (ex.: ${DEFAULT_USER_REPERTOIRE_SIGLA}, até ${COMMUNITY_SIGLA_MAX} caracteres)`}
        aria-label={t("Sigla da comunidade")}
        maxLength={COMMUNITY_SIGLA_MAX}
        required
        autoCapitalize="characters"
        spellCheck={false}
      />
      <p className="text-xs leading-relaxed text-ink-soft">
        {t("A sigla aparece no topo quando o nome não couber entre o título Cantavi e os botões.")}
      </p>

      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <h3 className="text-sm font-semibold text-ink">{t("Logo da comunidade")}</h3>
        <p className="mt-0.5 text-xs text-ink-soft">
          {t("Ela aparece no Sobre e no centro do QR Code ao compartilhar esta comunidade.")}
        </p>
        <div className="mt-3 flex items-center gap-3">
          {logo ? (
            <img
              src={logo}
              alt={t("Logo de {name}", { name: nome.trim() || t("Nova comunidade") })}
              className="h-16 w-16 shrink-0 rounded-xl border border-line bg-white object-cover"
            />
          ) : (
            <div
              aria-hidden
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-line bg-card text-xs font-semibold text-ink-soft"
            >
              {(sigla.trim() || nome.trim() || "LOGO").slice(0, 3).toUpperCase()}
            </div>
          )}
          <div className="flex min-w-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              {logo ? t("Trocar logo") : t("Adicionar logo")}
            </button>
            {logo ? (
              <button
                type="button"
                onClick={() => {
                  setLogo("");
                  setLogoError("");
                }}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              >
                {t("Remover")}
              </button>
            ) : null}
          </div>
        </div>
        <input
          ref={logoInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label={t("Logo da comunidade")}
          onChange={onPickLogo}
        />
        {logoError ? <p role="alert" className="mt-3 text-sm text-danger">{logoError}</p> : null}
      </section>
    </div>
  );
}

function AboutStep({ nome, sigla, logo, sobre, setSobre }) {
  const { t } = useI18n();
  return (
    <div className="mt-4 space-y-4">
      <CommunityAboutEditor value={sobre} onChange={setSobre} />
      <section className="overflow-hidden rounded-2xl border border-line bg-card">
        <h3 className="border-b border-line px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {t("Prévia")}
        </h3>
        <CommunityAboutPreview nome={nome} sigla={sigla} logoSrc={logo} aboutHtml={sobre} compact />
      </section>
    </div>
  );
}


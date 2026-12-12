import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/lib/i18n.js";

export default function CommunityMembersDialog({ members, onClose }) {
  const { t } = useI18n();

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="participantes-titulo"
        className="flex max-h-[min(32rem,85vh)] w-full max-w-sm flex-col rounded-2xl border border-line bg-card text-ink shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 id="participantes-titulo" className="text-base font-semibold text-ink">
              {t("Participantes")}
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              {t(
                members.length === 1 ? "{count} participante" : "{count} participantes",
                { count: members.length },
              )}
            </p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label={t("Fechar")}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            <CloseIcon />
          </button>
        </div>
        {members.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-ink-soft">{t("Nenhum participante ainda.")}</p>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto border-t border-line">
            {members.map((member) => (
              <li key={member.id} className="border-b border-line/80 px-4 py-3 last:border-b-0">
                <p className="truncate text-sm font-medium text-ink">{t(member.nome)}</p>
                <p className="mt-0.5 truncate text-xs text-ink-soft">
                  {member.papel === "criador" ? t("Criador") : t("Participante")}
                  {member.desde ? ` · ${formatMemberSince(member.desde, t)}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>,
    document.body,
  );
}

function formatMemberSince(iso, t) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return t("Desde {date}", { date: date.toLocaleDateString("pt-BR") });
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

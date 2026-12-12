import { useEffect, useRef, useState } from "react";
import { COMMUNITY_SOBRE_MAX, isCommunityAboutEmpty, sanitizeCommunityAboutHtml } from "@/lib/communityAbout.js";
import { useI18n } from "@/lib/i18n.js";

const FORMATS = [
  { command: "bold", label: "Negrito", icon: BoldIcon },
  { command: "italic", label: "Itálico", icon: ItalicIcon },
  { command: "underline", label: "Sublinhado", icon: UnderlineIcon },
  { command: "strikeThrough", label: "Tachado", icon: StrikeIcon },
  { command: "insertUnorderedList", label: "Lista", icon: ListIcon },
  { command: "insertOrderedList", label: "Lista numerada", icon: NumberedListIcon },
];

export default function CommunityAboutEditor({ value, onChange }) {
  const { t } = useI18n();
  const editorRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const focusedRef = useRef(false);

  useEffect(() => {
    const node = editorRef.current;
    if (!node || focusedRef.current) return;
    const next = value || "";
    if (node.innerHTML !== next) node.innerHTML = next;
  }, [value]);

  const emit = () => {
    const html = sanitizeCommunityAboutHtml(editorRef.current?.innerHTML || "");
    onChange(html);
  };

  const apply = (command) => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    emit();
  };

  const empty = isCommunityAboutEmpty(value);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-paper">
      <div className="flex flex-wrap gap-0.5 border-b border-line bg-card px-1.5 py-1.5" role="toolbar" aria-label={t("Formatação do texto")}>
        {FORMATS.map((format) => {
          const Icon = format.icon;
          return (
            <button
              key={format.command}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => apply(format.command)}
              aria-label={t(format.label)}
              title={t(format.label)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <Icon />
            </button>
          );
        })}
      </div>
      <div className="relative">
        {empty && !focused ? (
          <p className="pointer-events-none absolute left-3 top-2 text-sm text-ink-soft">
            {t("Escreva a apresentação da comunidade...")}
          </p>
        ) : null}
        <div
          ref={editorRef}
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-label={t("Sobre a comunidade")}
          className="community-about-html min-h-40 w-full px-3 py-2 text-sm leading-relaxed text-ink outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine"
          onInput={emit}
          onFocus={() => {
            focusedRef.current = true;
            setFocused(true);
          }}
          onBlur={() => {
            focusedRef.current = false;
            setFocused(false);
            emit();
          }}
        />
      </div>
      <p className="border-t border-line px-3 py-1.5 text-xs text-ink-soft">
        {t("Até {max} caracteres.", { max: COMMUNITY_SOBRE_MAX })}
      </p>
    </div>
  );
}

function BoldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 5h6.5a3.5 3.5 0 0 1 0 7H7zM7 12h7.5a3.5 3.5 0 0 1 0 7H7z" />
    </svg>
  );
}

function ItalicIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M10 5h8M6 19h8M14.5 5 9.5 19" />
    </svg>
  );
}

function UnderlineIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M7 5v7a5 5 0 0 0 10 0V5M6 19h12" />
    </svg>
  );
}

function StrikeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M6 12h12M8 7.5c1.2-1.5 2.8-2.3 4.5-2.3 2.4 0 4 1.2 4 3.1 0 .7-.2 1.3-.6 1.7M8.2 14.2C8.8 16.4 10.4 18 13 18c2.4 0 4-1.3 4-3.2" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M9 6h11M9 12h11M9 18h11M5 6h.01M5 12h.01M5 18h.01" />
    </svg>
  );
}

function NumberedListIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M10 6h11M10 12h11M10 18h11M4 6h1.5V9M4 9h2M5 15v.01M4 18h2.5l-2.5-3h2.5" />
    </svg>
  );
}

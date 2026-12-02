import { useState } from "react";
import {
  dismissNotificationPrompt,
  enableNotifications,
  useNotificationState,
} from "@/lib/notifications.js";

export default function NotificationPrompt() {
  const { shouldAsk } = useNotificationState();
  const [busy, setBusy] = useState(false);

  if (!shouldAsk) return null;

  const allow = async () => {
    setBusy(true);
    await enableNotifications();
    setBusy(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Ativar notificações"
      className="menu-pop fixed inset-x-0 bottom-0 z-[60] flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-4 shadow-lg">
        <h2 className="text-sm font-semibold text-ink">Ativar notificações?</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          Avisamos o andamento do download das prévias e quando o aplicativo for atualizado, com as
          novidades da nova versão. Você pode mudar isso depois em Configurações.
        </p>
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={dismissNotificationPrompt}
            disabled={busy}
            className="h-9 rounded-full border border-line bg-paper px-4 text-xs font-semibold text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            Agora não
          </button>
          <button
            type="button"
            onClick={allow}
            disabled={busy}
            className="h-9 rounded-full bg-pine px-4 text-xs font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 disabled:opacity-60"
          >
            Permitir
          </button>
        </div>
      </div>
    </div>
  );
}

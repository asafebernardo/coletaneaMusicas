export default function CommunityQrScannerDialog({ open, videoRef, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[160] flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ler-qr-titulo"
        className="w-full max-w-sm rounded-2xl bg-card p-4 text-ink shadow-xl"
      >
        <h2 id="ler-qr-titulo" className="text-sm font-semibold">Ler QR Code</h2>
        <p className="mt-1 text-xs text-ink-soft">Aponte a câmera para o QR Code da comunidade.</p>
        <video
          ref={videoRef}
          className="mt-3 aspect-square w-full rounded-xl bg-black object-cover"
          autoPlay
          muted
          playsInline
        />
        <button
          type="button"
          onClick={onClose}
          className="mt-3 inline-flex h-10 items-center justify-center rounded-xl border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
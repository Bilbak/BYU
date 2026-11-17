const EVENTS = [
  "🚀 Site vitrine livré · Studio Kairos",
  "⚡ Landing page acceptée · Formly",
  "📱 App mobile en cours · Norflow",
  "✅ Module back-end validé · DataCloud",
  "🌐 E-commerce lancé · Boutique Alma",
  "🤖 Outil IA livré · Nexum",
  "📊 Dashboard accepté · FlowOps",
  "🎨 Identité visuelle en cours · Yuno",
  "🧩 API connectée · Arkio",
  "⭐ Avis 5★ reçu — Théo B.",
];

const REPEATED = [...EVENTS, ...EVENTS];

export default function MarketplaceTicker() {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/50 overflow-hidden"
      style={{ background: "rgba(5,5,7,0.8)", backdropFilter: "blur(12px)", height: 34 }}
      aria-hidden="true"
    >
      <div className="animate-ticker flex items-center h-full whitespace-nowrap">
        {REPEATED.map((ev, i) => (
          <span key={i} className="inline-flex items-center gap-4 px-8 font-mono text-[11px] text-fg-4">
            {ev}
            <span className="text-border">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

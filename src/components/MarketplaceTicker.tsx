const EVENTS = [
  { k: "site", txt: "Yasmine K. a accepté M-04 · Site vitrine studio yoga", price: "1 490€" },
  { k: "api", txt: "Amir D. livre M-02 · API Stripe webhook", price: "890€" },
  { k: "app", txt: "Théo B. assigné à M-07 · Onboarding mobile", price: "2 390€" },
  { k: "ai", txt: "Naïma S. soumet M-03 · Chatbot LangChain", price: "1 190€" },
  { k: "brand", txt: "Léa R. accepte M-01 · Identité Kairos", price: "690€" },
  { k: "shop", txt: "Hugo P. livre M-05 · Migration Shopify", price: "2 190€" },
  { k: "dash", txt: "Mathis C. en cours sur M-08 · Admin B2B", price: "2 890€" },
  { k: "landing", txt: "Salma B. accepte M-02 · Landing SaaS A/B", price: "590€" },
];

export default function MarketplaceTicker() {
  const loop = [...EVENTS, ...EVENTS];
  return (
    <div className="border-b border-border bg-bg/60 backdrop-blur-sm relative z-50">
      <div className="relative overflow-hidden mask-fade-x">
        <div className="flex gap-8 py-2 animate-ticker whitespace-nowrap">
          {loop.map((e, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-2.5 font-mono text-[11px] text-fg3"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal" />
              <span className="uppercase text-violet font-semibold">[{e.k}]</span>
              <span>{e.txt}</span>
              <span className="text-lime">→ {e.price}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

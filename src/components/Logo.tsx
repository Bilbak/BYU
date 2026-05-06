export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        className="h-7 w-7"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <linearGradient id="byuG" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C5CFF" />
            <stop offset="60%" stopColor="#5BB8FF" />
            <stop offset="100%" stopColor="#00D4AA" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="#0B0D12" stroke="#1C2130" />
        <path
          d="M12 11h9.5c3.3 0 5.5 1.7 5.5 4.5 0 2.1-1.3 3.5-3 4 2.2.5 3.7 2 3.7 4.3 0 3-2.5 5.2-6 5.2H12V11Zm8.6 7.4c1.6 0 2.5-.7 2.5-2s-.9-2-2.5-2H16v4h4.6Zm.3 7.6c1.7 0 2.7-.8 2.7-2.2 0-1.4-1-2.2-2.7-2.2H16v4.4h4.9Z"
          fill="url(#byuG)"
        />
      </svg>
      <span className="font-display font-black tracking-tightest2 text-[17px] text-fg">
        BYU
      </span>
      <span className="hidden sm:inline font-mono text-[10px] text-fg4 tracking-[0.2em] uppercase border-l border-border pl-2 ml-0.5">
        BY · YOU
      </span>
    </span>
  );
}

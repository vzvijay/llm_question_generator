export function HeroIllustration() {
  return (
    <svg
      className="hero-illustration"
      viewBox="0 0 480 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of learning with books and a globe"
    >
      <defs>
        <linearGradient id="heroBg" x1="0" y1="0" x2="480" y2="320">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="glow" x1="240" y1="40" x2="240" y2="200">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bookGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      <rect width="480" height="320" rx="24" fill="url(#heroBg)" />
      <ellipse cx="240" cy="120" rx="160" ry="80" fill="url(#glow)" />

      {/* Globe */}
      <circle cx="240" cy="118" r="52" fill="#1e293b" stroke="#475569" strokeWidth="2" />
      <ellipse cx="240" cy="118" rx="52" ry="18" stroke="#64748b" strokeWidth="1.5" fill="none" />
      <ellipse cx="240" cy="118" rx="18" ry="52" stroke="#64748b" strokeWidth="1.5" fill="none" />
      <path
        d="M188 118c0-28 23-52 52-52M292 118c0 28-23 52-52 52"
        stroke="#94a3b8"
        strokeWidth="1.2"
        fill="none"
      />
      <circle cx="240" cy="118" r="8" fill="#fbbf24" opacity="0.9" />

      {/* Light rays */}
      <path d="M240 50 L240 30 M210 58 L198 42 M270 58 L282 42 M188 90 L172 82 M292 90 L308 82" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

      {/* Left book stack */}
      <rect x="72" y="178" width="88" height="14" rx="3" fill="#334155" />
      <rect x="68" y="192" width="96" height="16" rx="3" fill="url(#bookGrad)" />
      <rect x="76" y="208" width="80" height="14" rx="3" fill="#475569" />
      <rect x="84" y="192" width="8" height="30" rx="2" fill="#1e293b" opacity="0.3" />

      {/* Right book */}
      <path
        d="M320 210 L320 178 Q360 172 392 178 L392 210 Q360 218 320 210Z"
        fill="url(#bookGrad)"
      />
      <path d="M320 178 L320 210" stroke="#1e293b" strokeWidth="2" opacity="0.25" />
      <line x1="340" y1="182" x2="378" y2="186" stroke="#93c5fd" strokeWidth="2" opacity="0.6" />
      <line x1="338" y1="192" x2="376" y2="196" stroke="#93c5fd" strokeWidth="2" opacity="0.4" />

      {/* Quiz card floating */}
      <rect x="168" y="228" width="144" height="56" rx="10" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
      <rect x="180" y="242" width="72" height="6" rx="3" fill="#475569" />
      <rect x="180" y="254" width="100" height="6" rx="3" fill="#334155" />
      <circle cx="288" cy="256" r="10" fill="#22c55e" opacity="0.85" />
      <path d="M284 256 L287 259 L293 252" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Decorative dots */}
      <circle cx="420" cy="68" r="4" fill="#60a5fa" opacity="0.5" />
      <circle cx="56" cy="140" r="3" fill="#a78bfa" opacity="0.5" />
      <circle cx="400" cy="240" r="5" fill="#34d399" opacity="0.35" />
    </svg>
  )
}

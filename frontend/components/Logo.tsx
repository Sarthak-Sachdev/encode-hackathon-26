/** The PayeeGuard mark: a serif "P" in a ruled square, like a ledger stamp. Same drawing as app/icon.svg. */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="2" fill="#1c1b19" />
      <rect x="4.5" y="4.5" width="23" height="23" rx="1" fill="none" stroke="#fbfaf6" strokeWidth="1" />
      <text x="16" y="22.5" textAnchor="middle" fontFamily="Georgia, 'Source Serif 4', serif" fontWeight="700" fontSize="17" fill="#fbfaf6">
        P
      </text>
    </svg>
  );
}

/** `compact` hides the word mark on small screens to save space in the header. */
export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-2xl font-extrabold ${light ? 'text-white' : 'text-stone-900'}`}>
      <svg aria-hidden viewBox="0 0 32 32" className="size-8">
        <rect x="2" y="7" width="28" height="18" rx="4" fill="#ff5a36" />
        <circle cx="21" cy="7" r="3" fill={light ? '#1c1917' : '#f6f1e7'} />
        <circle cx="21" cy="25" r="3" fill={light ? '#1c1917' : '#f6f1e7'} />
        <path d="M21 11v10" stroke={light ? '#1c1917' : '#f6f1e7'} strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
      <span className={compact ? 'hidden sm:inline' : ''}>stubs</span>
    </span>
  )
}

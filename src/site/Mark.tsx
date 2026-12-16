// Alba's mark: the arched doorway of the bakehouse with the sun low in it, the way it looks at
// half past six from Olive Lane. Drawn in currentColor so it takes the colour around it.
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 21.5V11a7 7 0 0 1 14 0v10.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M3 21.5h18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="3" fill="currentColor" />
    </svg>
  );
}

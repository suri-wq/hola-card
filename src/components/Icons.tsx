const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" strokeWidth={2.6} {...base}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const BookmarkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth={2} {...base}>
    <path d="M6 3h12v18l-6-4-6 4z" />
  </svg>
);

export const SpeakerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth={2} {...base}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </svg>
);

/** 올라카드 마스코트: 볼이 빨간 작은 카드 친구 */
export const Mascot = ({ size = 64, mood = 'happy', bob = false }: { size?: number; mood?: 'happy' | 'wow'; bob?: boolean }) => (
  <svg className={`mascot${bob ? ' bob' : ''}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden>
    <ellipse cx="32" cy="59" rx="16" ry="3" fill="#f0e4d8" />
    <rect x="12" y="8" width="40" height="48" rx="11" fill="#ffd25e" transform="rotate(-6 32 32)" />
    <rect x="12" y="6" width="40" height="48" rx="11" fill="#fff" stroke="#3a2e2a" strokeWidth="2.5" />
    <path d="M40 6h1a11 11 0 0 1 11 11v1" fill="none" stroke="#e04857" strokeWidth="4" strokeLinecap="round" />
    {mood === 'wow' ? (
      <>
        <path d="M21 27l3-3 3 3M37 27l3-3 3 3" fill="none" stroke="#3a2e2a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="32" cy="37" rx="4" ry="4.5" fill="#3a2e2a" />
      </>
    ) : (
      <>
        <circle cx="24" cy="27" r="2.8" fill="#3a2e2a" />
        <circle cx="40" cy="27" r="2.8" fill="#3a2e2a" />
        <path d="M27.5 34q4.5 4.5 9 0" fill="none" stroke="#3a2e2a" strokeWidth="2.5" strokeLinecap="round" />
      </>
    )}
    <circle cx="19" cy="33" r="3.2" fill="#ff9aa2" opacity=".8" />
    <circle cx="45" cy="33" r="3.2" fill="#ff9aa2" opacity=".8" />
  </svg>
);

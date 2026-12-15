interface PlatformIconProps {
  platformId: string;
  className?: string;
}

export default function PlatformIcon({ platformId, className = 'h-5 w-5' }: PlatformIconProps) {
  if (platformId === 'spotify') {
    return (
      <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" fill="currentColor" r="11" />
        <path
          d="M6.4 9.2c3.6-1.1 7.6-.7 11.1 1.1M7.1 12.2c3-0.8 6.4-.5 9.3 1M7.8 15c2.4-.6 5.1-.4 7.5.8"
          stroke="var(--color-canvas)"
          strokeLinecap="round"
          strokeWidth="1.7"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.25" fill="currentColor" />
      <path
        d="M12 2.75v2.5m0 13.5v2.5M2.75 12h2.5m13.5 0h2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

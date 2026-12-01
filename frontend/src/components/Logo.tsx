interface LogoProps {
  className?: string;
}

/**
 * Logo 01 · Yükseliş Çizgisi
 * Three diagonal ascending steps with an isolated İznik Cobalt focus apex.
 */
export function Logo({ className = "w-6 h-6" }: LogoProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 19H9V14.5H13.5V10H18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18.5" cy="6" r="2.1" fill="var(--accent-cobalt)" />
    </svg>
  );
}

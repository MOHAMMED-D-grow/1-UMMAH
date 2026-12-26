import React, { useState } from 'react';

export function EightPointStar({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="6.5"
        y="6.5"
        width="19"
        height="19"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="6.5"
        y="6.5"
        width="19"
        height="19"
        transform="rotate(45 16 16)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="16" cy="16" r="3.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Minimalist, dignified raised index finger emblem representing Tawheed
 * (La ilaha illallah) for the 1 UMMAH platform logo.
 */
export function TawheedFingerMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Graceful hand contour with index finger raised straight upward */}
      <path
        d="M12.0 28.0 L12.0 25.4 C10.4 23.6 9.5 21.4 9.6 18.9 C9.7 16.5 10.6 15.0 11.9 14.3 L11.9 5.3 C11.9 4.0 12.75 3.1 13.75 3.1 C14.75 3.1 15.6 4.0 15.6 5.3 L15.6 13.5 C16.3 12.7 17.5 12.7 18.2 13.5 C18.95 12.95 20.1 13.25 20.65 14.1 C21.65 14.0 22.6 14.95 22.6 16.3 L22.6 19.3 C22.6 22.1 21.45 24.3 19.7 25.6 L19.7 28.0"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Natural separation of folded middle and ring fingers */}
      <path
        d="M15.6 13.5 L15.6 17.6"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M18.2 13.5 L18.2 18.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M20.65 14.1 L20.65 18.7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Thumb folded gently across the curled fingers */}
      <path
        d="M10.15 19.2 C11.4 17.6 13.6 17.3 15.9 18.1 C16.85 18.42 17.25 19.45 16.75 20.3 C16.25 21.1 15.1 21.3 14.0 20.9 C12.95 20.52 12.2 20.45 11.4 20.75"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#064E3B] text-[#F8F5EC] p-6 text-center islamic-geometric-bg ${className}`}
        role="img"
        aria-label={alt}
      >
        <EightPointStar className="w-8 h-8 text-[#C6A45C] mb-2" />
        {fallbackTitle && (
          <span className="font-display text-lg font-semibold tracking-wide">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ArchDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-4 my-2">
      <div className="h-px flex-1 bg-[#064E3B]/15 dark:bg-[#C6A45C]/20" />
      <div className="flex items-center gap-2 text-[#C6A45C]">
        <EightPointStar className="w-4 h-4" />
        {label && (
          <span className="text-xs font-medium tracking-wider text-[#2D473F] dark:text-[#C5D1CC]">
            {label}
          </span>
        )}
      </div>
      <div className="h-px flex-1 bg-[#064E3B]/15 dark:bg-[#C6A45C]/20" />
    </div>
  );
}

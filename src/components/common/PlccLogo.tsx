import React from 'react';

interface PlccLogoProps {
  className?: string;
  size?: number;
}

/**
 * Official-inspired Promised Land Christian Center (PLCC) emblem.
 * Features the golden cross & embracing sanctuary arc from the PLCC Ka Link identity.
 * Designed to be swapped cleanly if a binary SVG/PNG brand asset is supplied later.
 */
export const PlccLogo: React.FC<PlccLogoProps> = ({ className = '', size = 40 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#082D23" stroke="#D4AF37" strokeWidth="1.75" />
      {/* Golden sanctuary arc */}
      <path
        d="M17.5 34.5C17.5 43.2 24.1 49.5 32.5 49.5C39.6 49.5 45.4 44.8 47 38.2C44.2 42.3 39.2 44.8 33.4 44.8C24.8 44.8 19.8 39.6 20.6 31.8C21.2 25.7 25.8 20.5 32 19.2C23.5 19.4 17.5 26 17.5 34.5Z"
        fill="#D4AF37"
      />
      {/* Central Cross */}
      <path
        d="M32 14V41M22 25.5H42"
        stroke="#F3DC86"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Subtle rising horizon curve */}
      <path
        d="M15 41.5C21 46.5 29.5 48.5 39 46.5C43.5 45.5 47 43.2 49.5 40.5"
        stroke="#F3DC86"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
};

import React from 'react';

interface BrandMarkProps {
  className?: string;
  size?: number;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="1.5"
      width="29"
      height="29"
      rx="6.5"
      style={{
        fill: 'rgb(var(--ff-surface))',
        stroke: 'rgb(var(--ff-border))',
      }}
      strokeWidth="1.5"
    />
    {/* Architectural time ring */}
    <circle
      cx="16"
      cy="16"
      r="8.25"
      style={{ stroke: 'rgb(var(--ff-border))' }}
      strokeWidth="2.2"
    />
    {/* Terracotta focus arc */}
    <path
      d="M16 7.75A8.25 8.25 0 0 1 24.25 16"
      style={{ stroke: 'rgb(var(--ff-primary))' }}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M16 7.75A8.25 8.25 0 0 0 8.85 20.12"
      style={{ stroke: 'rgb(var(--ff-accent))' }}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Center anchor dot */}
    <circle cx="16" cy="16" r="2.2" style={{ fill: 'rgb(var(--ff-text))' }} />
  </svg>
);

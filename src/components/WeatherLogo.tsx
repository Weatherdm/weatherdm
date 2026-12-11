import { useId } from 'react';

type WeatherLogoProps = {
  size?: number;
  withWordmark?: boolean;
  className?: string;
};

/** Фирменный знак weatherDM: солнце, облако и капля дождя. */
export default function WeatherLogo({ size = 44, withWordmark = true, className = '' }: WeatherLogoProps) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const sun = `sun-${raw}`;
  const ray = `ray-${raw}`;
  const cloud = `cloud-${raw}`;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_16px_rgba(255,255,255,0.2)]"
      >
        <defs>
          <radialGradient id={sun} cx="38%" cy="30%" r="75%">
            <stop stopColor="#ffffff" />
            <stop offset="0.45" stopColor="#d6d6d6" />
            <stop offset="1" stopColor="#8a8a8a" />
          </radialGradient>
          <linearGradient id={ray} x1="12" y1="8" x2="52" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#9a9a9a" />
          </linearGradient>
          <linearGradient id={cloud} x1="18" y1="36" x2="44" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#b8b8b8" />
          </linearGradient>
        </defs>
        <g stroke={`url(#${ray})`} strokeWidth="2.4" strokeLinecap="round">
          <path d="M46 26h5M18 26h-5M32 9v5M22.1 14.6l-3.5-3.5M41.9 14.6l3.5-3.5M22.1 37.4l-3.5 3.5M41.9 37.4l3.5 3.5M32 43v5" />
        </g>
        <circle cx="32" cy="26" r="11.5" fill={`url(#${sun})`} />
        <path
          d="M20 47a6 6 0 0 1 6-6 8.5 8.5 0 0 1 16-1.5A6 6 0 0 1 43 52H25a5 5 0 0 1-5-5Z"
          fill={`url(#${cloud})`}
        />
        <path d="M27 55.5h10" stroke="#d0d0d0" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      </svg>
      {withWordmark && (
        <span className="font-display text-[1.05rem] font-extrabold tracking-tight text-white">
          weather<span className="text-neutral-400">DM</span>
        </span>
      )}
    </span>
  );
}

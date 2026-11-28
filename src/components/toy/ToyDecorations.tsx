import React from 'react';

export const SheriffStarBadge: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 44,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M32 6L38.6 19.6L53.6 18.2L44.5 30.2L53.6 42.2L38.6 40.8L32 54.4L25.4 40.8L10.4 42.2L19.5 30.2L10.4 18.2L25.4 19.6L32 6Z"
      fill="#FFD23F"
      stroke="#B45309"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="6" r="3.2" fill="#FFE885" stroke="#B45309" strokeWidth="2" />
    <circle cx="53.6" cy="18.2" r="3.2" fill="#FFE885" stroke="#B45309" strokeWidth="2" />
    <circle cx="53.6" cy="42.2" r="3.2" fill="#FFE885" stroke="#B45309" strokeWidth="2" />
    <circle cx="32" cy="54.4" r="3.2" fill="#FFE885" stroke="#B45309" strokeWidth="2" />
    <circle cx="10.4" cy="42.2" r="3.2" fill="#FFE885" stroke="#B45309" strokeWidth="2" />
    <circle cx="10.4" cy="18.2" r="3.2" fill="#FFE885" stroke="#B45309" strokeWidth="2" />
    <circle cx="32" cy="30.2" r="7.5" fill="#FFF3B0" stroke="#D97706" strokeWidth="2" />
  </svg>
);

export const FluffyCloud: React.FC<{ className?: string; opacity?: number }> = ({
  className = '',
  opacity = 0.94,
}) => (
  <svg
    viewBox="0 0 220 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ opacity }}
    aria-hidden="true"
  >
    <path
      d="M28 88C14 88 6 79 6 68C6 57 15 48 27 48C30 30 46 18 66 18C83 18 98 28 104 42C111 33 123 27 136 27C158 27 175 43 177 64C194 64 208 74 208 86C208 96 198 102 182 102H34C22 102 12 96 28 88Z"
      fill="#FFFFFF"
    />
    <path
      d="M34 94C22 94 14 88 14 80C14 75 18 70 24 68C28 78 38 84 52 84H180C192 84 198 88 198 92C198 96 190 98 178 98H34V94Z"
      fill="#DCEEFF"
    />
  </svg>
);

export const FluffyCloudsLayer: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <FluffyCloud className="absolute -top-3 left-[4%] w-36 sm:w-48 md:w-56" opacity={0.9} />
    <FluffyCloud className="absolute top-[10%] right-[5%] w-40 sm:w-56 md:w-64" opacity={0.88} />
    {!compact && (
      <>
        <FluffyCloud className="absolute top-[36%] left-[12%] w-28 sm:w-40" opacity={0.78} />
        <FluffyCloud className="absolute top-[42%] right-[16%] w-32 sm:w-44" opacity={0.75} />
      </>
    )}
    <FluffyCloud className="absolute bottom-[18%] left-[2%] w-36 sm:w-52" opacity={0.82} />
    <FluffyCloud className="absolute bottom-[16%] right-[3%] w-36 sm:w-48" opacity={0.82} />
  </div>
);

export const ToyBlockLetter: React.FC<{
  letter: string;
  color?: 'red' | 'blue' | 'yellow' | 'green';
  className?: string;
}> = ({ letter, color = 'red', className = '' }) => {
  const palette = {
    red: { bg: '#FEE2E2', border: '#D92B2B', text: '#B91C1C' },
    blue: { bg: '#DBEAFE', border: '#2563EB', text: '#1D4ED8' },
    yellow: { bg: '#FEF3C7', border: '#D97706', text: '#B45309' },
    green: { bg: '#DCFCE7', border: '#16A34A', text: '#15803D' },
  }[color];

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl border-4 font-display font-bold shadow-md select-none ${className}`}
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.text,
        boxShadow: `0 4px 0 ${palette.border}, 0 8px 14px rgba(15,23,42,0.18)`,
      }}
      aria-hidden="true"
    >
      {letter}
    </div>
  );
};

export const ToyRocketSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 80 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M40 8C54 24 58 46 56 74H24C22 46 26 24 40 8Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
    <path d="M40 8C48 18 52 28 54 34H26C28 28 32 18 40 8Z" fill="#D92B2B" stroke="#1E293B" strokeWidth="3" />
    <path d="M24 58L10 78L24 74V58Z" fill="#D92B2B" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
    <path d="M56 58L70 78L56 74V58Z" fill="#D92B2B" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
    <circle cx="40" cy="48" r="9" fill="#7CC2F5" stroke="#1E293B" strokeWidth="3" />
    <path d="M32 74H48L44 88H36L32 74Z" fill="#FFD23F" stroke="#1E293B" strokeWidth="2.5" />
    <path d="M35 88C35 96 40 104 40 104C40 104 45 96 45 88H35Z" fill="#F97316" />
  </svg>
);

export const ToyRoomFloor: React.FC<{ isLandscape?: boolean }> = ({ isLandscape = true }) => (
  <div
    className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden ${
      isLandscape ? 'h-16 md:h-20' : 'h-12'
    }`}
    aria-hidden="true"
  >
    {/* White baseboard */}
    <div className="h-3.5 w-full bg-[#FFFDF8] border-t-2 border-b-2 border-[#E2D4BA]" />
    {/* Wood planks */}
    <div className="h-full w-full bg-wood-floor relative">
      {isLandscape && (
        <div className="hidden md:flex items-end gap-1.5 absolute left-6 -top-8">
          <ToyBlockLetter letter="B" color="red" className="w-9 h-9 text-lg -rotate-6" />
          <ToyBlockLetter letter="P" color="yellow" className="w-9 h-9 text-lg rotate-3" />
          <ToyBlockLetter letter="M" color="blue" className="w-9 h-9 text-lg -rotate-3" />
        </div>
      )}
    </div>
  </div>
);

export const OrnateWoodFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  showCornerStars?: boolean;
}> = ({ children, className = '', innerClassName = '', showCornerStars = true }) => (
  <div className={`wood-frame-outer rounded-3xl p-2.5 sm:p-3.5 relative ${className}`}>
    {showCornerStars && (
      <>
        <SheriffStarBadge size={30} className="absolute -top-3 -left-3 z-10 sticker-cutout -rotate-12" />
        <SheriffStarBadge size={28} className="absolute -bottom-3 -right-3 z-10 sticker-cutout rotate-12" />
      </>
    )}
    <div className={`wood-frame-inner rounded-2xl overflow-hidden w-full h-full ${innerClassName}`}>
      {children}
    </div>
  </div>
);

export const DefaultBPMateAvatar: React.FC<{
  name: string;
  className?: string;
  accentColor?: string;
}> = ({ name, className = '', accentColor = '#4BA3E3' }) => {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('') || 'BP';

  return (
    <div
      className={`flex flex-col items-center justify-center font-display font-bold text-white select-none relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, ${accentColor} 0%, #2D7EC4 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_25%,#fff_0%,transparent_60%)]" />
      <span className="relative z-10 drop-shadow-sm">{initials}</span>
    </div>
  );
};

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

/* ==========================================================================
   Phase 1: Layered Toy-Room, Golden-Hour Window, Toy Screen & Tactile Props
   ========================================================================== */

/**
 * Moodboard 1 & 2: Paned bedroom window with wooden blinds, warm sunset sky,
 * optional polka-dot curtains, and golden-hour light rays.
 */
export const SunsetWindow: React.FC<{
  className?: string;
  showCurtains?: boolean;
  showSunbeams?: boolean;
}> = ({ className = '', showCurtains = true, showSunbeams = true }) => (
  <div className={`pointer-events-none relative select-none ${className}`} aria-hidden="true">
    {/* Warm sunbeams spilling downward into the room */}
    {showSunbeams && (
      <div
        className="toy-sunbeam absolute top-[55%] -left-[18%] w-[136%] h-[140%] -z-0 blur-[2px]"
        style={{ clipPath: 'polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)' }}
      />
    )}

    {/* Window Frame */}
    <div className="relative z-10 w-full h-full rounded-t-2xl rounded-b-lg bg-[#FFF2DC] p-2 sm:p-2.5 border-[3px] border-[#9A6045] shadow-[0_14px_32px_rgba(23,38,79,0.22)]">
      {/* Inner Sky Glass */}
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-toy-sunset-sky border-2 border-[#C88A4B]">
        {/* Soft Sunset Sun & Clouds */}
        <div className="absolute right-[14%] bottom-[14%] w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#FFF2DC] shadow-[0_0_32px_10px_rgba(246,180,95,0.85)] opacity-95" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#F28C62]/55 to-transparent" />

        {/* Window Panes (Mullions) */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 pointer-events-none">
          <div className="border-r-2 border-b-2 border-[#FFF2DC]/80" />
          <div className="border-b-2 border-[#FFF2DC]/80" />
          <div className="border-r-2 border-[#FFF2DC]/80" />
          <div />
        </div>

        {/* Wooden Venetian Blinds at Top */}
        <div className="absolute inset-x-0 top-0 h-[28%] flex flex-col justify-between bg-[#9A6045]/90 px-1 py-1 border-b-2 border-[#5C3415]">
          {[0, 1, 2, 3].map((slat) => (
            <div
              key={slat}
              className="h-1.5 sm:h-2 w-full rounded-sm bg-gradient-to-b from-[#F6B45F]/80 to-[#8B5426] shadow-xs"
            />
          ))}
        </div>

        {/* Polka-Dot Curtains (Moodboard 2) */}
        {showCurtains && (
          <>
            <div className="bg-toy-curtain absolute inset-y-0 left-0 w-[16%] rounded-br-3xl border-r-2 border-[#6EA12C]/50 shadow-md" />
            <div className="bg-toy-curtain absolute inset-y-0 right-0 w-[16%] rounded-bl-3xl border-l-2 border-[#6EA12C]/50 shadow-md" />
          </>
        )}
      </div>

      {/* Window Sill */}
      <div className="absolute -bottom-2.5 -inset-x-2.5 h-3.5 rounded-full bg-gradient-to-b from-[#FFF2DC] to-[#E4C79D] border-2 border-[#9A6045] shadow-md" />
    </div>
  </div>
);

/**
 * Moodboard 1 & 2: Wooden wall shelf with playful toy props for middle-ground depth.
 */
export const ToyRoomShelf: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`pointer-events-none relative select-none ${className}`} aria-hidden="true">
    <div className="flex items-end justify-center gap-2 px-3 pb-0.5">
      <ToyBlockLetter letter="I" color="red" className="w-6 h-6 text-xs -rotate-6" />
      <ToyBlockLetter letter="W" color="yellow" className="w-6 h-6 text-xs rotate-3" />
      <SheriffStarBadge size={22} className="-rotate-6 mb-0.5" />
    </div>
    <div className="h-2.5 w-full rounded-full toy-wood-plaque" />
  </div>
);

/**
 * Moodboard 1, 2 & 3: Warm golden-hour or cyan-blue cinema spotlight glow.
 */
export const WarmSpotlight: React.FC<{
  variant?: 'golden' | 'cinema';
  className?: string;
}> = ({ variant = 'golden', className = '' }) => (
  <div
    className={`pointer-events-none absolute inset-0 ${className}`}
    style={{
      background:
        variant === 'cinema'
          ? 'radial-gradient(circle at 50% 45%, rgba(120, 188, 235, 0.28) 0%, rgba(36, 61, 120, 0.15) 42%, transparent 74%)'
          : 'radial-gradient(circle at 50% 40%, rgba(255, 242, 220, 0.34) 0%, rgba(246, 180, 95, 0.18) 44%, transparent 74%)',
    }}
    aria-hidden="true"
  />
);

/**
 * Multi-layered toy-room background environment (Far Background, Middle Layer, Foreground).
 * All decorative layers are non-interactive (`pointer-events-none`).
 */
export const ToyRoomEnvironment: React.FC<{
  variant?: 'golden_hour' | 'cinema_night' | 'scrapbook';
  isLandscape?: boolean;
  showWindow?: boolean;
  showShelf?: boolean;
}> = ({
  variant = 'golden_hour',
  isLandscape = true,
  showWindow = true,
  showShelf = true,
}) => {
  if (variant === 'cinema_night') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-toy-cinema" />
        <WarmSpotlight variant="cinema" />
        {/* Subtle night-room ambient stars */}
        <div className="absolute top-[12%] left-[10%] w-2 h-2 rounded-full bg-[#78BCEB]/45" />
        <div className="absolute top-[20%] right-[14%] w-1.5 h-1.5 rounded-full bg-[#FFF2DC]/40" />
        <div className="absolute bottom-[22%] left-[16%] w-1.5 h-1.5 rounded-full bg-[#F6B45F]/35" />
        {/* Darkened wooden floor rim */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#080F24] to-transparent" />
      </div>
    );
  }

  if (variant === 'scrapbook') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-checkerboard" />
        <div className="absolute inset-0 bg-[#FFF2DC]/15" />
        <WarmSpotlight variant="golden" />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-yellow-gingham border-t-4 border-[#D92B2B]" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Far Background: Warm Toy-Room Sky Wall */}
      <div className="absolute inset-0 bg-toy-room-wall" />
      <FluffyCloudsLayer compact={!isLandscape} />

      {/* Middle Layer: Golden-Hour Sunset Window & Wall Shelf */}
      {showWindow && (
        <SunsetWindow
          className={`absolute ${
            isLandscape
              ? 'top-[6%] left-1/2 -translate-x-1/2 w-56 h-44 lg:w-72 lg:h-52 opacity-85'
              : 'top-[7%] left-1/2 -translate-x-1/2 w-40 h-32 opacity-75'
          }`}
          showCurtains={isLandscape}
        />
      )}

      {showShelf && isLandscape && (
        <ToyRoomShelf className="hidden md:block absolute top-[18%] right-[4%] w-36 opacity-90" />
      )}

      {/* Foreground: Baseboard, Rich Wood Floorboards & Cozy Rug */}
      <div
        className={`absolute inset-x-0 bottom-0 overflow-hidden ${
          isLandscape ? 'h-16 md:h-20' : 'h-12'
        }`}
      >
        <div className="h-3 w-full bg-[#FFF2DC] border-t-2 border-b-2 border-[#E4C79D]" />
        <div className="h-full w-full bg-wood-plank-rich relative">
          <div className="bg-toy-rug absolute left-1/2 -translate-x-1/2 top-2 w-[62%] max-w-md h-8 rounded-full border-2 border-[#D92B2B]/35 opacity-85" />
        </div>
      </div>

      {isLandscape && (
        <div className="hidden md:flex items-end gap-1.5 absolute left-6 bottom-12">
          <ToyBlockLetter letter="B" color="red" className="w-8 h-8 text-base -rotate-6" />
          <ToyBlockLetter letter="P" color="yellow" className="w-8 h-8 text-base rotate-3" />
          <ToyBlockLetter letter="M" color="blue" className="w-8 h-8 text-base -rotate-3" />
        </div>
      )}
    </div>
  );
};

/**
 * Moodboard 2 & 3: Expressive green toy-tablet bezel frame.
 * Wraps slide or highlight content as a physical toy-screen stage.
 */
export const ToyScreenFrame: React.FC<{
  children: React.ReactNode;
  mode?: 'daylight' | 'cinema';
  showStatusBar?: boolean;
  className?: string;
  screenClassName?: string;
}> = ({
  children,
  mode = 'daylight',
  showStatusBar = false,
  className = '',
  screenClassName = '',
}) => (
  <div
    className={`toy-bezel-green rounded-[2rem] p-3 sm:p-4 pt-7 sm:pt-9 relative ${
      mode === 'cinema' ? 'toy-screen-glow' : ''
    } ${className}`}
  >
    {/* Top Molded Brow: Playful Stylized Eyes & Center LED */}
    <div
      className="pointer-events-none absolute top-1.5 sm:top-2 inset-x-0 flex items-center justify-center gap-6 sm:gap-10"
      aria-hidden="true"
    >
      <div className="w-6 h-4 sm:w-8 sm:h-5 rounded-full bg-[#FFF2DC] border-2 border-[#135A3B] flex items-center justify-end pr-1 shadow-inner">
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#17264F]" />
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`w-2 h-2 rounded-full ${
            mode === 'cinema'
              ? 'bg-[#78BCEB] shadow-[0_0_8px_#78BCEB]'
              : 'bg-[#F6B45F]'
          }`}
        />
      </div>
      <div className="w-6 h-4 sm:w-8 sm:h-5 rounded-full bg-[#FFF2DC] border-2 border-[#135A3B] flex items-center justify-start pl-1 shadow-inner">
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#17264F]" />
      </div>
    </div>

    {/* Inner Screen */}
    <div
      className={`relative rounded-[1.35rem] overflow-hidden border-[3px] ${
        mode === 'cinema'
          ? 'border-[#78BCEB]/60 bg-[#0F1E42]'
          : 'border-[#135A3B]/50 bg-[#FFF2DC]'
      } w-full h-full ${screenClassName}`}
    >
      {showStatusBar && (
        <div
          className="pointer-events-none flex items-center justify-between px-3.5 py-1 text-[10px] font-bold tracking-wider text-[#F6B45F]/90 bg-[#17264F]/70 border-b border-white/10"
          aria-hidden="true"
        >
          <span>⚡ REC</span>
          <span>BPM-CAM • 100%</span>
        </div>
      )}
      {children}
    </div>
  </div>
);

/**
 * Tactile carved wooden nameplate for hero titles or #1 winner labels.
 */
export const WoodenNameplate: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`toy-wood-plaque rounded-2xl px-4 py-2 text-[#FFF2DC] font-display font-bold relative inline-flex items-center gap-2 ${className}`}
  >
    <span className="w-1.5 h-1.5 rounded-full bg-[#F6B45F] shrink-0" aria-hidden="true" />
    <span>{children}</span>
    <span className="w-1.5 h-1.5 rounded-full bg-[#F6B45F] shrink-0" aria-hidden="true" />
  </div>
);

/**
 * Scrapbook sticker/paper label with subtle masking-tape accent.
 */
export const StickerLabel: React.FC<{
  children: React.ReactNode;
  tone?: 'cream' | 'sunset' | 'green' | 'sky';
  tilt?: 'left' | 'right' | 'none';
  className?: string;
}> = ({ children, tone = 'cream', tilt = 'none', className = '' }) => {
  const toneStyles = {
    cream: 'toy-paper-label text-[#17264F]',
    sunset: 'bg-[#F28C62] text-white border-2 border-[#FFF2DC] shadow-md',
    green: 'bg-[#239B68] text-[#FFF2DC] border-2 border-[#FFF2DC] shadow-md',
    sky: 'bg-[#78BCEB] text-[#17264F] border-2 border-[#FFF2DC] shadow-md',
  }[tone];

  const tiltClass =
    tilt === 'left' ? '-rotate-2' : tilt === 'right' ? 'rotate-2' : '';

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl font-display font-bold text-xs sm:text-sm ${toneStyles} ${tiltClass} ${className}`}
    >
      {children}
    </div>
  );
};

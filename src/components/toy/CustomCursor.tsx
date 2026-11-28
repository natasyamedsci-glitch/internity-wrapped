import React, { useEffect, useRef, useState } from 'react';

interface Sparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  createdAt: number;
}

interface CustomCursorProps {
  enabled: boolean;
  sparkleTrail: boolean;
  reduceMotion: boolean;
}

const SPARKLE_COLORS = ['#FFD23F', '#FFFFFF', '#D92B2B', '#4BA3E3'];

export const CustomCursor: React.FC<CustomCursorProps> = ({
  enabled,
  sparkleTrail,
  reduceMotion,
}) => {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const lastSparkleTime = useRef(0);
  const sparkleIdRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const active = enabled && isFinePointer;

  useEffect(() => {
    if (active) {
      document.body.classList.add('toy-cursor-active');
    } else {
      document.body.classList.remove('toy-cursor-active');
    }
    return () => document.body.classList.remove('toy-cursor-active');
  }, [active]);

  useEffect(() => {
    if (!active) return;

    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('button, a, input, select, textarea, [role="button"], .cursor-interactive'),
      );
      setIsHoveringInteractive(interactive);

      if (sparkleTrail && !reduceMotion) {
        const now = performance.now();
        if (now - lastSparkleTime.current > 45) {
          lastSparkleTime.current = now;
          const newSparkle: Sparkle = {
            id: sparkleIdRef.current++,
            x: e.clientX + (Math.random() - 0.5) * 14,
            y: e.clientY + (Math.random() - 0.5) * 14,
            size: 6 + Math.random() * 6,
            color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
            createdAt: now,
          };
          setSparkles((prev) => [...prev.slice(-10), newSparkle]);
        }
      }
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => setPos({ x: -100, y: -100 });

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [active, sparkleTrail, reduceMotion]);

  useEffect(() => {
    if (!sparkleTrail || reduceMotion || sparkles.length === 0) return;
    const timer = window.setInterval(() => {
      const now = performance.now();
      setSparkles((prev) => prev.filter((s) => now - s.createdAt < 420));
    }, 80);
    return () => window.clearInterval(timer);
  }, [sparkleTrail, reduceMotion, sparkles.length]);

  if (!active || pos.x < -50) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden" aria-hidden="true">
      {/* Sparkle trail */}
      {sparkleTrail &&
        !reduceMotion &&
        sparkles.map((s) => (
          <div
            key={s.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 animate-ping"
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              animationDuration: '420ms',
            }}
          >
            <svg viewBox="0 0 24 24" fill={s.color} className="w-full h-full drop-shadow-sm">
              <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
            </svg>
          </div>
        ))}

      {/* Main Toy Sheriff Star Cursor */}
      <div
        className="absolute transition-transform duration-75"
        style={{
          left: pos.x,
          top: pos.y,
          transform: `translate(-25%, -20%) scale(${isPressed ? 0.85 : isHoveringInteractive ? 1.18 : 1}) rotate(${
            isHoveringInteractive ? '12deg' : '0deg'
          })`,
        }}
      >
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path
            d="M16 2L19.6 10.5L28.8 11.4L21.8 17.6L23.9 26.6L16 21.9L8.1 26.6L10.2 17.6L3.2 11.4L12.4 10.5L16 2Z"
            fill={isHoveringInteractive ? '#D92B2B' : '#FFD23F'}
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="15.5" r="3" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};

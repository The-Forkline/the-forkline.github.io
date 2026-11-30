import React, { useRef, useState } from 'react';

interface BorderGlowProps {
  children: React.ReactNode;
  edgeSensitivity?: number;
  glowColor?: string;
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
  className?: string;
  onClick?: () => void;
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  backgroundColor = 'rgba(4, 16, 9, 0.6)',
  borderRadius = 14,
  glowRadius = 32,
  glowIntensity = 0.85,
  colors = ['#00ff66', '#10b981', '#a7f3d0'],
  className = '',
  onClick
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursorPos({ x, y });
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      style={{
        borderRadius: `${borderRadius}px`,
        padding: '1px',
        position: 'relative',
        display: 'inline-block',
        cursor: 'pointer'
      }}
      className={`group transition-all duration-200 ${className}`}
    >
      <div
        className="absolute inset-0 transition-opacity duration-200 pointer-events-none"
        style={{
          borderRadius: `${borderRadius}px`,
          opacity: isHovered ? glowIntensity : 0.15,
          background: `radial-gradient(circle ${glowRadius * 2}px at ${cursorPos.x}% ${cursorPos.y}%, ${colors[0]}, ${colors[1]}, transparent 70%)`,
          filter: `blur(${glowRadius / 10}px)`
        }}
      />

      <div
        style={{
          backgroundColor,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: `${Math.max(borderRadius - 1, 0)}px`
        }}
        className="relative z-10 w-full h-full border border-[#00ff66]/20 group-hover:border-[#00ff66]/50 transition-colors"
      >
        {children}
      </div>
    </div>
  );
};

export default BorderGlow;

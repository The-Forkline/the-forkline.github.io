import React, { useRef, useState } from 'react';

interface SpecularButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  radius?: number;
  tint?: string;
  tintOpacity?: number;
  textColor?: string;
  lineColor?: string;
  baseColor?: string;
  accentVariant?: 'green' | 'white' | 'emerald';
  intensity?: number;
  idleIntensity?: number;
  followMouse?: boolean;
}

export const SpecularButton: React.FC<SpecularButtonProps> = ({
  children = 'Action',
  size = 'md',
  radius = 12,
  textColor = '#f0fdf4',
  lineColor = '#00ff66',
  baseColor = 'rgba(0, 255, 102, 0.28)',
  accentVariant = 'green',
  intensity = 1,
  idleIntensity = 0.25,
  followMouse = true,
  className = '',
  style,
  onClick,
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!buttonRef.current || !followMouse) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const sizeClasses = {
    sm: 'px-3.5 py-2 text-xs tracking-tight',
    md: 'px-4.5 py-2.5 text-xs font-semibold tracking-tight',
    lg: 'px-6 py-3 text-sm font-bold tracking-tight'
  }[size];

  const activeLine =
    accentVariant === 'white'
      ? '#a7f3d0'
      : accentVariant === 'emerald'
      ? '#10b981'
      : lineColor || '#00ff66';

  return (
    <button
      ref={buttonRef}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      style={{
        borderRadius: `${radius}px`,
        background: isHovered
          ? 'linear-gradient(145deg, rgba(0, 255, 102, 0.18) 0%, rgba(3, 18, 9, 0.72) 100%)'
          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(2, 12, 6, 0.65) 100%)',
        backdropFilter: 'blur(18px) saturate(160%)',
        WebkitBackdropFilter: 'blur(18px) saturate(160%)',
        color: isHovered ? '#00ff66' : textColor,
        border: `1px solid ${isHovered ? activeLine : baseColor}`,
        boxShadow: isHovered
          ? `inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 22px ${activeLine}44`
          : `inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 6px 18px rgba(0, 0, 0, 0.55)`,
        ...style
      }}
      className={`relative inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer overflow-hidden font-sans ${sizeClasses} ${className}`}
      {...props}
    >
      <span
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: isHovered ? 0.45 * intensity : 0.15 * idleIntensity,
          background: `radial-gradient(circle 80px at ${mousePos.x}% ${mousePos.y}%, rgba(0, 255, 102, 0.45), transparent 70%)`
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
};

export default SpecularButton;

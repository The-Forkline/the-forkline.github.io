import React, { useCallback, useEffect, useRef } from 'react';

export interface BorderGlowProps {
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
  style?: React.CSSProperties;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export interface BorderGlowButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  variant?: 'accent' | 'primary' | 'secondary' | 'contrast';
  edgeSensitivity?: number;
  glowColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
}

export const DEFAULT_BORDER_GLOW_CONFIG = {
  edgeSensitivity: 30,
  glowColor: '40 80 80',
  glowRadius: 40,
  glowIntensity: 1.0,
  coneSpread: 25,
  animated: false,
  colors: ['#c084fc', '#f472b6', '#38bdf8']
};

export function computePointerEdgeMetrics(
  el: HTMLElement,
  clientX: number,
  clientY: number,
  edgeSensitivity = 30
): { angle: number; proximity: number } {
  const rect = el.getBoundingClientRect();
  const w = Math.max(rect.width, 1);
  const h = Math.max(rect.height, 1);
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const dx = x - w / 2;
  const dy = y - h / 2;

  const angle = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;

  const kx = dx !== 0 ? w / 2 / Math.abs(dx) : Infinity;
  const ky = dy !== 0 ? h / 2 / Math.abs(dy) : Infinity;
  const minK = Math.min(kx, ky);
  const edgeRatio = Number.isFinite(minK) && minK > 0 ? Math.min(1, 1 / minK) : 0;

  const minDim = Math.min(w, h);
  let proximity = 0;
  if (minDim <= 72) {
    proximity = Math.min(1, 0.58 + edgeRatio * 0.42);
  } else {
    const startRatio = Math.max(0, Math.min(0.85, edgeSensitivity / 100));
    proximity = Math.max(
      0,
      Math.min(1, (edgeRatio - startRatio) / Math.max(1 - startRatio, 0.05))
    );
  }

  return { angle, proximity };
}

export function applyBorderGlowVars(
  el: HTMLElement,
  angle: number,
  proximity: number
) {
  el.style.setProperty('--cursor-angle', `${angle.toFixed(1)}deg`);
  el.style.setProperty('--edge-proximity', proximity.toFixed(3));
}

/**
 * Installs a single delegated pointer listener so every interactive button
 * (.bw-btn-primary, .bw-btn-secondary, .dash-accent-btn, [data-border-glow])
 * receives cursor-angle and edge-proximity CSS variables smoothly.
 */
export function useGlobalButtonBorderGlow() {
  useEffect(() => {
    let activeTarget: HTMLElement | null = null;

    const handlePointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest<HTMLElement>(
        '[data-border-glow="true"], .bw-btn-primary, .bw-btn-secondary, .dash-accent-btn'
      );

      if (activeTarget && activeTarget !== btn) {
        activeTarget.style.setProperty('--edge-proximity', '0');
        activeTarget = null;
      }

      if (!btn || (btn as HTMLButtonElement).disabled) return;
      activeTarget = btn;

      const sensitivityAttr = btn.getAttribute('data-edge-sensitivity');
      const sensitivity = sensitivityAttr ? Number(sensitivityAttr) : 30;
      const { angle, proximity } = computePointerEdgeMetrics(
        btn,
        e.clientX,
        e.clientY,
        sensitivity
      );
      applyBorderGlowVars(btn, angle, proximity);
    };

    const handlePointerLeave = () => {
      if (activeTarget) {
        activeTarget.style.setProperty('--edge-proximity', '0');
        activeTarget = null;
      }
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointercancel', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointercancel', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, []);
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  edgeSensitivity = DEFAULT_BORDER_GLOW_CONFIG.edgeSensitivity,
  glowColor = DEFAULT_BORDER_GLOW_CONFIG.glowColor,
  backgroundColor = '#120F17',
  borderRadius = 28,
  glowRadius = DEFAULT_BORDER_GLOW_CONFIG.glowRadius,
  glowIntensity = DEFAULT_BORDER_GLOW_CONFIG.glowIntensity,
  coneSpread = DEFAULT_BORDER_GLOW_CONFIG.coneSpread,
  animated = DEFAULT_BORDER_GLOW_CONFIG.animated,
  colors = DEFAULT_BORDER_GLOW_CONFIG.colors,
  className = '',
  style,
  onClick
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (!el) return;
      const { angle, proximity } = computePointerEdgeMetrics(
        el,
        e.clientX,
        e.clientY,
        edgeSensitivity
      );
      applyBorderGlowVars(el, angle, proximity);
    },
    [edgeSensitivity]
  );

  const handlePointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--edge-proximity', animated ? '0.65' : '0');
  }, [animated]);

  const c0 = colors[0] || '#c084fc';
  const c1 = colors[1] || '#f472b6';
  const c2 = colors[2] || '#38bdf8';

  return (
    <div
      ref={ref}
      data-border-glow="true"
      data-edge-sensitivity={edgeSensitivity}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      style={
        {
          '--bg-color': backgroundColor,
          '--glow-hsl': glowColor,
          '--glow-radius': `${glowRadius}px`,
          '--glow-intensity': glowIntensity,
          '--cone-spread': coneSpread,
          '--glow-c1': c0,
          '--glow-c2': c1,
          '--glow-c3': c2,
          borderRadius: `${borderRadius}px`,
          backgroundColor,
          ...style
        } as React.CSSProperties
      }
      className={`border-glow-card ${animated ? 'border-glow-animated' : ''} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div className="border-glow-inner">{children}</div>
    </div>
  );
};

export const BorderGlowButton: React.FC<BorderGlowButtonProps> = ({
  children,
  size = 'md',
  variant = 'secondary',
  edgeSensitivity = DEFAULT_BORDER_GLOW_CONFIG.edgeSensitivity,
  glowColor = DEFAULT_BORDER_GLOW_CONFIG.glowColor,
  borderRadius = 28,
  glowRadius = DEFAULT_BORDER_GLOW_CONFIG.glowRadius,
  glowIntensity = DEFAULT_BORDER_GLOW_CONFIG.glowIntensity,
  coneSpread = DEFAULT_BORDER_GLOW_CONFIG.coneSpread,
  animated = DEFAULT_BORDER_GLOW_CONFIG.animated,
  colors = DEFAULT_BORDER_GLOW_CONFIG.colors,
  className = '',
  style,
  type = 'button',
  ...props
}) => {
  const sizeClass = {
    xs: 'px-2.5 py-1 text-[11px] font-semibold',
    sm: 'px-3.5 py-1.5 text-xs font-semibold',
    md: 'px-4 py-2 text-xs font-bold',
    lg: 'px-6 py-3 text-sm font-bold',
    icon: 'w-9 h-9 p-0 justify-center'
  }[size];

  const variantClass = {
    accent: 'dash-accent-btn',
    primary: 'bw-btn-primary',
    secondary: 'bw-btn-secondary',
    contrast: 'dash-contrast-card border bw-border'
  }[variant];

  const c0 = colors[0] || '#c084fc';
  const c1 = colors[1] || '#f472b6';
  const c2 = colors[2] || '#38bdf8';

  return (
    <button
      type={type}
      data-border-glow="true"
      data-edge-sensitivity={edgeSensitivity}
      style={
        {
          '--glow-hsl': glowColor,
          '--glow-radius': `${glowRadius}px`,
          '--glow-intensity': glowIntensity,
          '--cone-spread': coneSpread,
          '--glow-c1': c0,
          '--glow-c2': c1,
          '--glow-c3': c2,
          borderRadius: `${borderRadius}px`,
          ...style
        } as React.CSSProperties
      }
      className={`border-glow-btn inline-flex items-center justify-center gap-2 cursor-pointer ${
        animated ? 'border-glow-animated' : ''
      } ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default BorderGlow;

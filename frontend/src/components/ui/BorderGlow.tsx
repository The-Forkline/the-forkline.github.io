import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import './BorderGlow.css';

export interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  edgeSensitivity?: number;
  glowColor?: string;
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
  fillOpacity?: number;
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
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
  fillOpacity?: number;
}

export const DEFAULT_BORDER_GLOW_CONFIG = {
  edgeSensitivity: 30,
  glowColor: '42 96 60',
  backgroundColor: '#0a0a0d',
  borderRadius: 28,
  glowRadius: 38,
  glowIntensity: 1.0,
  coneSpread: 28,
  animated: false,
  colors: ['#ffffff', '#fbbf24', '#ef4444'],
  fillOpacity: 0.42
};

export function parseHSL(hslStr: string) {
  const match = hslStr.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 270, s: 75, l: 58 };
  return {
    h: parseFloat(match[1]),
    s: parseFloat(match[2]),
    l: parseFloat(match[3])
  };
}

export function buildGlowVars(glowColor: string, intensity: number): Record<string, string> {
  const { h, s, l } = parseHSL(glowColor);
  const base = `${h}deg ${s}% ${l}%`;
  const opacities = [100, 60, 50, 40, 30, 20, 10];
  const keys = ['', '-60', '-50', '-40', '-30', '-20', '-10'];
  const vars: Record<string, string> = {};
  for (let i = 0; i < opacities.length; i++) {
    vars[`--glow-color${keys[i]}`] = `hsl(${base} / ${Math.min(opacities[i] * intensity, 100)}%)`;
  }
  return vars;
}

const GRADIENT_POSITIONS = ['80% 55%', '69% 34%', '8% 6%', '41% 38%', '86% 85%', '82% 18%', '51% 4%'];
const GRADIENT_KEYS = [
  '--gradient-one',
  '--gradient-two',
  '--gradient-three',
  '--gradient-four',
  '--gradient-five',
  '--gradient-six',
  '--gradient-seven'
];
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];

export function buildGradientVars(colors: string[]): Record<string, string> {
  const vars: Record<string, string> = {};
  for (let i = 0; i < 7; i++) {
    const c = colors[Math.min(COLOR_MAP[i], colors.length - 1)] || '#fbbf24';
    vars[GRADIENT_KEYS[i]] = `radial-gradient(at ${GRADIENT_POSITIONS[i]}, ${c} 0px, transparent 52%)`;
  }
  vars['--gradient-base'] = `linear-gradient(${colors[1] || colors[0] || '#fbbf24'} 0 100%)`;
  return vars;
}

export function isLightColor(color: string): boolean {
  const value = color.trim().replace('#', '');
  if (!/^[\da-f]{3}([\da-f]{3})?$/i.test(value)) return false;
  const hex = value.length === 3 ? value.split('').map((char) => char + char).join('') : value;
  const red = parseInt(hex.slice(0, 2), 16);
  const green = parseInt(hex.slice(2, 4), 16);
  const blue = parseInt(hex.slice(4, 6), 16);
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 180;
}

function easeOutCubic(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
function easeInCubic(x: number) {
  return x * x * x;
}

function animateValue({
  start = 0,
  end = 100,
  duration = 1000,
  delay = 0,
  ease = easeOutCubic,
  onUpdate,
  onEnd
}: {
  start?: number;
  end?: number;
  duration?: number;
  delay?: number;
  ease?: (x: number) => number;
  onUpdate: (val: number) => void;
  onEnd?: () => void;
}) {
  const t0 = performance.now() + delay;
  let frame = 0;
  function tick() {
    const elapsed = performance.now() - t0;
    const t = Math.min(Math.max(elapsed / duration, 0), 1);
    onUpdate(start + (end - start) * ease(t));
    if (t < 1) frame = requestAnimationFrame(tick);
    else if (onEnd) onEnd();
  }
  const timer = window.setTimeout(() => {
    frame = requestAnimationFrame(tick);
  }, delay);
  return () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
  };
}

export function computeCanonicalEdgeAndAngle(
  el: HTMLElement,
  clientX: number,
  clientY: number,
  outerReachPx = 76
): { edgePct: number; angleDeg: number } {
  const rect = el.getBoundingClientRect();
  const w = Math.max(rect.width, 1);
  const h = Math.max(rect.height, 1);
  const cx = w / 2;
  const cy = h / 2;
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const dx = x - cx;
  const dy = y - cy;

  let angleDeg = 0;
  if (dx !== 0 || dy !== 0) {
    angleDeg = (Math.atan2(dy, dx) * (180 / Math.PI) + 90 + 360) % 360;
  }

  const outX = Math.max(rect.left - clientX, 0, clientX - rect.right);
  const outY = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
  const outDist = Math.hypot(outX, outY);

  if (outDist > 0) {
    const pct = outDist <= outerReachPx ? (1 - outDist / outerReachPx) * 95 : 0;
    return { edgePct: Math.max(0, Math.min(100, pct)), angleDeg };
  }

  let kx = Infinity;
  let ky = Infinity;
  if (dx !== 0) kx = cx / Math.abs(dx);
  if (dy !== 0) ky = cy / Math.abs(dy);
  const edge = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);

  // Small/compact buttons scale edge proximity cleanly so full perimeter stays responsive
  const minDim = Math.min(w, h);
  const edgePct = minDim <= 76 ? Math.min(100, 62 + edge * 38) : edge * 100;
  return { edgePct, angleDeg };
}

interface ButtonAnimState {
  currentAngle: number;
  targetAngle: number;
  currentEdge: number;
  targetEdge: number;
  initialized: boolean;
}

/**
 * Spring-interpolates `--edge-proximity` (0..100) and `--cursor-angle` (deg)
 * on every button as the pointer moves inside OR around buttons.
 */
export function useGlobalButtonBorderGlow() {
  useEffect(() => {
    const states = new Map<HTMLElement, ButtonAnimState>();
    let rafId: number | null = null;
    const baseVars = {
      ...buildGlowVars(DEFAULT_BORDER_GLOW_CONFIG.glowColor, DEFAULT_BORDER_GLOW_CONFIG.glowIntensity),
      ...buildGradientVars(DEFAULT_BORDER_GLOW_CONFIG.colors)
    };

    const tick = () => {
      let active = false;
      states.forEach((st, el) => {
        if (!el.isConnected) {
          states.delete(el);
          return;
        }
        const angleDelta = ((st.targetAngle - st.currentAngle + 540) % 360) - 180;
        const edgeDelta = st.targetEdge - st.currentEdge;
        st.currentAngle = (st.currentAngle + angleDelta * 0.25 + 360) % 360;
        st.currentEdge += edgeDelta * 0.24;

        el.style.setProperty('--cursor-angle', `${st.currentAngle.toFixed(3)}deg`);
        el.style.setProperty('--edge-proximity', `${st.currentEdge.toFixed(3)}`);

        if (st.currentEdge > 2) {
          el.classList.add('sweep-active');
        } else {
          el.classList.remove('sweep-active');
        }

        if (Math.abs(angleDelta) > 0.2 || Math.abs(edgeDelta) > 0.25) {
          active = true;
        } else if (st.targetEdge === 0 && st.currentEdge <= 0.5) {
          el.style.setProperty('--edge-proximity', '0');
          el.classList.remove('sweep-active');
          states.delete(el);
        }
      });

      rafId = active ? window.requestAnimationFrame(tick) : null;
    };

    const scheduleTick = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    const selector =
      '.border-glow-btn, .bw-btn-primary, .bw-btn-secondary, .dash-accent-btn';

    const handlePointerMove = (e: PointerEvent) => {
      const elements = document.querySelectorAll<HTMLElement>(selector);
      const px = e.clientX;
      const py = e.clientY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const outerReach = 76;

      elements.forEach((el) => {
        if ((el as HTMLButtonElement).disabled) return;
        const rect = el.getBoundingClientRect();
        if (
          rect.width === 0 ||
          rect.height === 0 ||
          rect.bottom < -outerReach ||
          rect.top > vh + outerReach ||
          rect.right < -outerReach ||
          rect.left > vw + outerReach
        ) {
          return;
        }

        const outX = Math.max(rect.left - px, 0, px - rect.right);
        const outY = Math.max(rect.top - py, 0, py - rect.bottom);
        const outDist = Math.hypot(outX, outY);

        if (outDist > outerReach) {
          const prev = states.get(el);
          if (prev) {
            prev.targetEdge = 0;
            scheduleTick();
          }
          return;
        }

        if (!el.dataset.bgInit) {
          el.dataset.bgInit = '1';
          Object.entries(baseVars).forEach(([k, v]) => {
            if (!el.style.getPropertyValue(k)) el.style.setProperty(k, v);
          });
        }

        const { edgePct, angleDeg } = computeCanonicalEdgeAndAngle(el, px, py, outerReach);
        let st = states.get(el);
        if (!st) {
          st = {
            currentAngle: angleDeg,
            targetAngle: angleDeg,
            currentEdge: 0,
            targetEdge: edgePct,
            initialized: true
          };
          states.set(el, st);
        } else {
          st.targetAngle = angleDeg;
          st.targetEdge = edgePct;
        }
        scheduleTick();
      });
    };

    const clearAll = () => {
      states.forEach((st) => {
        st.targetEdge = 0;
      });
      scheduleTick();
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', clearAll);
    window.addEventListener('blur', clearAll);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', clearAll);
      window.removeEventListener('blur', clearAll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  className = '',
  edgeSensitivity = DEFAULT_BORDER_GLOW_CONFIG.edgeSensitivity,
  glowColor = DEFAULT_BORDER_GLOW_CONFIG.glowColor,
  backgroundColor = DEFAULT_BORDER_GLOW_CONFIG.backgroundColor,
  borderRadius = DEFAULT_BORDER_GLOW_CONFIG.borderRadius,
  glowRadius = DEFAULT_BORDER_GLOW_CONFIG.glowRadius,
  glowIntensity = DEFAULT_BORDER_GLOW_CONFIG.glowIntensity,
  coneSpread = DEFAULT_BORDER_GLOW_CONFIG.coneSpread,
  animated = DEFAULT_BORDER_GLOW_CONFIG.animated,
  colors = DEFAULT_BORDER_GLOW_CONFIG.colors,
  fillOpacity = DEFAULT_BORDER_GLOW_CONFIG.fillOpacity,
  style,
  onClick
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const { edgePct, angleDeg } = computeCanonicalEdgeAndAngle(card, e.clientX, e.clientY, 0);
    card.style.setProperty('--edge-proximity', `${edgePct.toFixed(3)}`);
    card.style.setProperty('--cursor-angle', `${angleDeg.toFixed(3)}deg`);
  }, []);

  useEffect(() => {
    if (!animated || !cardRef.current) return;
    const card = cardRef.current;
    const angleStart = 110;
    const angleEnd = 465;
    card.classList.add('sweep-active');
    card.style.setProperty('--cursor-angle', `${angleStart}deg`);

    const animations = [
      animateValue({
        duration: 500,
        onUpdate: (v) => card.style.setProperty('--edge-proximity', `${v}`)
      }),
      animateValue({
        ease: easeInCubic,
        duration: 1500,
        end: 50,
        onUpdate: (v) => {
          card.style.setProperty(
            '--cursor-angle',
            `${(angleEnd - angleStart) * (v / 100) + angleStart}deg`
          );
        }
      }),
      animateValue({
        ease: easeOutCubic,
        delay: 1500,
        duration: 2250,
        start: 50,
        end: 100,
        onUpdate: (v) => {
          card.style.setProperty(
            '--cursor-angle',
            `${(angleEnd - angleStart) * (v / 100) + angleStart}deg`
          );
        }
      }),
      animateValue({
        ease: easeInCubic,
        delay: 2500,
        duration: 1500,
        start: 100,
        end: 0,
        onUpdate: (v) => card.style.setProperty('--edge-proximity', `${v}`),
        onEnd: () => card.classList.remove('sweep-active')
      })
    ];

    return () => {
      animations.forEach((cancel) => cancel());
      card.classList.remove('sweep-active');
    };
  }, [animated]);

  const glowVars = useMemo(
    () => buildGlowVars(glowColor, glowIntensity),
    [glowColor, glowIntensity]
  );
  const gradVars = useMemo(() => buildGradientVars(colors), [colors]);
  const lightSurface = isLightColor(backgroundColor);

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      className={`border-glow-card${lightSurface ? ' border-glow-card--light' : ''} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
      style={
        {
          '--card-bg': backgroundColor,
          '--edge-sensitivity': edgeSensitivity,
          '--border-radius': `${borderRadius}px`,
          '--glow-padding': `${glowRadius}px`,
          '--cone-spread': coneSpread,
          '--fill-opacity': fillOpacity,
          ...glowVars,
          ...gradVars,
          ...style
        } as React.CSSProperties
      }
    >
      <span className="edge-light" />
      <div className="border-glow-inner">{children}</div>
    </div>
  );
};

export const BorderGlowButton: React.FC<BorderGlowButtonProps> = ({
  children,
  size = 'md',
  variant = 'secondary',
  edgeSensitivity = 15,
  glowColor = DEFAULT_BORDER_GLOW_CONFIG.glowColor,
  backgroundColor,
  borderRadius = DEFAULT_BORDER_GLOW_CONFIG.borderRadius,
  glowRadius = 26,
  glowIntensity = DEFAULT_BORDER_GLOW_CONFIG.glowIntensity,
  coneSpread = DEFAULT_BORDER_GLOW_CONFIG.coneSpread,
  animated = false,
  colors = DEFAULT_BORDER_GLOW_CONFIG.colors,
  fillOpacity = 0.45,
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

  const variantBg =
    backgroundColor ||
    (variant === 'accent' || variant === 'primary'
      ? 'var(--bw-primary-bg)'
      : variant === 'contrast'
      ? 'var(--bw-panel)'
      : 'var(--bw-subtle)');

  const variantClass = {
    accent: 'dash-accent-btn',
    primary: 'bw-btn-primary',
    secondary: 'bw-btn-secondary',
    contrast: 'dash-contrast-card'
  }[variant];

  const glowVars = useMemo(
    () => buildGlowVars(glowColor, glowIntensity),
    [glowColor, glowIntensity]
  );
  const gradVars = useMemo(() => buildGradientVars(colors), [colors]);

  return (
    <button
      type={type}
      className={`border-glow-btn gap-2 cursor-pointer ${variantClass} ${sizeClass} ${className}`}
      style={
        {
          '--card-bg': variantBg,
          '--edge-sensitivity': edgeSensitivity,
          '--border-radius': `${borderRadius}px`,
          '--glow-padding': `${glowRadius}px`,
          '--cone-spread': coneSpread,
          '--fill-opacity': fillOpacity,
          ...glowVars,
          ...gradVars,
          ...style
        } as React.CSSProperties
      }
      {...props}
    >
      <span className="edge-light" />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
};

export default BorderGlow;

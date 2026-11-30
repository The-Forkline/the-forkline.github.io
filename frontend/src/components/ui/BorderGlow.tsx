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
  glowColor: '270 75 40',
  glowRadius: 40,
  glowIntensity: 1.0,
  coneSpread: 25,
  animated: false,
  colors: ['#4c1d95', '#6d28d9', '#7e22ce']
};

interface GlowAnimState {
  currentAngle: number;
  targetAngle: number;
  currentProx: number;
  targetProx: number;
  currentX: number;
  targetX: number;
  currentY: number;
  targetY: number;
  initialized: boolean;
}

/**
 * Computes pointer angle (0deg = top center, clockwise) and edge proximity [0..1]
 * both when hovering INSIDE and AROUND the element's perimeter (`outerMarginPx`).
 */
export function computePointerEdgeMetrics(
  el: HTMLElement,
  clientX: number,
  clientY: number,
  edgeSensitivity = 30,
  outerMarginPx = 96
): { angle: number; proximity: number; relX: number; relY: number } {
  const rect = el.getBoundingClientRect();
  const w = Math.max(rect.width, 1);
  const h = Math.max(rect.height, 1);
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const dxCenter = x - w / 2;
  const dyCenter = y - h / 2;

  const angle = ((Math.atan2(dyCenter, dxCenter) * 180) / Math.PI + 90 + 360) % 360;
  const relX = Math.max(-25, Math.min(125, (x / w) * 100));
  const relY = Math.max(-25, Math.min(125, (y / h) * 100));

  // Distance outside the rectangle (0 when inside)
  const outX = Math.max(rect.left - clientX, 0, clientX - rect.right);
  const outY = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
  const outDist = Math.hypot(outX, outY);

  if (outDist > 0) {
    // Cursor is AROUND the exterior of the element — smooth magnetic perimeter ramp
    const outerProx = outDist <= outerMarginPx ? 1 - outDist / outerMarginPx : 0;
    return {
      angle,
      proximity: Math.max(0, Math.min(1, outerProx * 0.92)),
      relX,
      relY
    };
  }

  // Cursor is inside the element — ramp toward edges based on edgeSensitivity
  const kx = dxCenter !== 0 ? w / 2 / Math.abs(dxCenter) : Infinity;
  const ky = dyCenter !== 0 ? h / 2 / Math.abs(dyCenter) : Infinity;
  const minK = Math.min(kx, ky);
  const edgeRatio = Number.isFinite(minK) && minK > 0 ? Math.min(1, 1 / minK) : 0;

  const minDim = Math.min(w, h);
  let proximity = 0;
  if (minDim <= 76) {
    // Small & medium buttons glow crisply everywhere hovered, brightest near edge
    proximity = Math.min(1, 0.72 + edgeRatio * 0.28);
  } else {
    const startRatio = Math.max(0, Math.min(0.85, edgeSensitivity / 100));
    proximity = Math.max(
      0,
      Math.min(1, (edgeRatio - startRatio) / Math.max(1 - startRatio, 0.05))
    );
  }

  return { angle, proximity, relX, relY };
}

export function applyBorderGlowVars(
  el: HTMLElement,
  angle: number,
  proximity: number,
  relX = 50,
  relY = 50
) {
  el.style.setProperty('--cursor-angle', `${angle.toFixed(2)}deg`);
  el.style.setProperty('--edge-proximity', proximity.toFixed(3));
  el.style.setProperty('--cursor-x', `${relX.toFixed(1)}%`);
  el.style.setProperty('--cursor-y', `${relY.toFixed(1)}%`);
}

function stepGlowAnimation(state: GlowAnimState): boolean {
  if (!state.initialized) {
    state.currentAngle = state.targetAngle;
    state.currentProx = state.targetProx;
    state.currentX = state.targetX;
    state.currentY = state.targetY;
    state.initialized = true;
    return true;
  }

  // Shortest-path angular interpolation so 359deg -> 1deg never spins backwards
  const angleDelta = ((state.targetAngle - state.currentAngle + 540) % 360) - 180;
  const proxDelta = state.targetProx - state.currentProx;
  const xDelta = state.targetX - state.currentX;
  const yDelta = state.targetY - state.currentY;

  state.currentAngle = (state.currentAngle + angleDelta * 0.26 + 360) % 360;
  state.currentProx += proxDelta * 0.22;
  state.currentX += xDelta * 0.24;
  state.currentY += yDelta * 0.24;

  const stillMoving =
    Math.abs(angleDelta) > 0.25 ||
    Math.abs(proxDelta) > 0.005 ||
    Math.abs(xDelta) > 0.2 ||
    Math.abs(yDelta) > 0.2;

  if (!stillMoving) {
    state.currentAngle = state.targetAngle;
    state.currentProx = state.targetProx;
    state.currentX = state.targetX;
    state.currentY = state.targetY;
  }

  return stillMoving;
}

/**
 * Delegated proximity & spring-angle animator for ALL buttons big & small.
 * Tracks cursor movement both INSIDE and AROUND (up to 96px exterior) interactive buttons,
 * animating `--cursor-angle` smoothly around the perimeter at 60fps.
 */
export function useGlobalButtonBorderGlow() {
  useEffect(() => {
    const states = new Map<HTMLElement, GlowAnimState>();
    let rafId: number | null = null;

    const tick = () => {
      let anyActive = false;

      states.forEach((state, el) => {
        if (!el.isConnected) {
          states.delete(el);
          return;
        }
        const moving = stepGlowAnimation(state);
        applyBorderGlowVars(
          el,
          state.currentAngle,
          state.currentProx,
          state.currentX,
          state.currentY
        );

        if (!moving && state.currentProx <= 0.008) {
          el.style.setProperty('--edge-proximity', '0');
          states.delete(el);
        } else if (moving) {
          anyActive = true;
        }
      });

      if (anyActive) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const selector =
      '[data-border-glow="true"], .bw-btn-primary, .bw-btn-secondary, .dash-accent-btn, .border-glow-btn';

    const handlePointerMove = (e: PointerEvent) => {
      const elements = document.querySelectorAll<HTMLElement>(selector);
      const px = e.clientX;
      const py = e.clientY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 96;

      elements.forEach((el) => {
        if ((el as HTMLButtonElement).disabled) return;
        // Skip standalone container cards that manage their own internal padding sensitivity unless close
        const isContainer = el.classList.contains('border-glow-card');
        const rect = el.getBoundingClientRect();

        // Quick viewport & coarse bounding cull
        if (
          rect.width === 0 ||
          rect.height === 0 ||
          rect.bottom < -margin ||
          rect.top > vh + margin ||
          rect.right < -margin ||
          rect.left > vw + margin
        ) {
          return;
        }

        const outX = Math.max(rect.left - px, 0, px - rect.right);
        const outY = Math.max(rect.top - py, 0, py - rect.bottom);
        const outDist = Math.hypot(outX, outY);

        if (outDist > (isContainer ? 56 : margin)) {
          const prev = states.get(el);
          if (prev) {
            prev.targetProx = 0;
            scheduleTick();
          }
          return;
        }

        const sensitivityAttr = el.getAttribute('data-edge-sensitivity');
        const sensitivity = sensitivityAttr ? Number(sensitivityAttr) : 30;
        const { angle, proximity, relX, relY } = computePointerEdgeMetrics(
          el,
          px,
          py,
          sensitivity,
          isContainer ? 56 : margin
        );

        let st = states.get(el);
        if (!st) {
          st = {
            currentAngle: angle,
            targetAngle: angle,
            currentProx: 0,
            targetProx: proximity,
            currentX: relX,
            targetX: relX,
            currentY: relY,
            targetY: relY,
            initialized: true
          };
          states.set(el, st);
        } else {
          st.targetAngle = angle;
          st.targetProx = proximity;
          st.targetX = relX;
          st.targetY = relY;
        }
        scheduleTick();
      });
    };

    const handleClear = () => {
      states.forEach((st) => {
        st.targetProx = 0;
      });
      scheduleTick();
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handleClear);
    window.addEventListener('blur', handleClear);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handleClear);
      window.removeEventListener('blur', handleClear);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  edgeSensitivity = DEFAULT_BORDER_GLOW_CONFIG.edgeSensitivity,
  glowColor = DEFAULT_BORDER_GLOW_CONFIG.glowColor,
  backgroundColor = '#09060f',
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
      const { angle, proximity, relX, relY } = computePointerEdgeMetrics(
        el,
        e.clientX,
        e.clientY,
        edgeSensitivity
      );
      applyBorderGlowVars(el, angle, proximity, relX, relY);
    },
    [edgeSensitivity]
  );

  const handlePointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--edge-proximity', animated ? '0.8' : '0');
  }, [animated]);

  const c0 = colors[0] || '#4c1d95';
  const c1 = colors[1] || '#6d28d9';
  const c2 = colors[2] || '#7e22ce';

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

  const c0 = colors[0] || '#4c1d95';
  const c1 = colors[1] || '#6d28d9';
  const c2 = colors[2] || '#7e22ce';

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

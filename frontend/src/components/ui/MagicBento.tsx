import React, { useEffect, useRef } from 'react';

export interface MagicBentoProps {
  columns?: number;
  rowHeight?: number;
  gap?: number;
  radius?: number;
  enableBorderGlow?: boolean;
  enableSpotlight?: boolean;
  enableTilt?: boolean;
  spotlightRadius?: number;
  clickEffect?: boolean;
  glowColor?: string;
  className?: string;
  children?: React.ReactNode;
}

export interface MagicBentoCardProps {
  colSpan?: 1 | 2 | 3 | 4;
  rowSpan?: 1 | 2;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const COL_SPAN_CLASS: Record<number, string> = {
  1: 'col-span-1',
  2: 'col-span-1 sm:col-span-2',
  3: 'col-span-1 sm:col-span-2 lg:col-span-3',
  4: 'col-span-1 sm:col-span-2 lg:col-span-4'
};

const ROW_SPAN_CLASS: Record<number, string> = {
  1: 'row-span-1',
  2: 'row-span-1 lg:row-span-2'
};

interface TiltState {
  rx: number;
  ry: number;
  tx: number;
  ty: number;
  targetRx: number;
  targetRy: number;
  targetTx: number;
  targetTy: number;
}

export const MagicBentoCard: React.FC<MagicBentoCardProps> = ({
  colSpan = 1,
  rowSpan = 1,
  onClick,
  className = '',
  style,
  children
}) => {
  return (
    <div
      data-magic-card="true"
      onClick={onClick}
      style={style}
      className={`magic-bento-card ${COL_SPAN_CLASS[colSpan] || 'col-span-1'} ${
        ROW_SPAN_CLASS[rowSpan] || 'row-span-1'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="magic-bento-card-spotlight" aria-hidden="true" />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};

export const MagicBento: React.FC<MagicBentoProps> = ({
  columns = 4,
  rowHeight = 200,
  gap = 12,
  radius = 20,
  enableBorderGlow = true,
  enableSpotlight = false,
  enableTilt = true,
  spotlightRadius = 300,
  clickEffect = false,
  glowColor = '126, 34, 206',
  className = '',
  children
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const tiltStates = new Map<HTMLElement, TiltState>();
    let rafId: number | null = null;

    const tickTilt = () => {
      let anyMoving = false;
      tiltStates.forEach((st, card) => {
        if (!card.isConnected) {
          tiltStates.delete(card);
          return;
        }

        const drx = st.targetRx - st.rx;
        const dry = st.targetRy - st.ry;
        const dtx = st.targetTx - st.tx;
        const dty = st.targetTy - st.ty;

        st.rx += drx * 0.2;
        st.ry += dry * 0.2;
        st.tx += dtx * 0.2;
        st.ty += dty * 0.2;

        const done =
          Math.abs(drx) < 0.02 &&
          Math.abs(dry) < 0.02 &&
          Math.abs(dtx) < 0.04 &&
          Math.abs(dty) < 0.04;

        if (done) {
          st.rx = st.targetRx;
          st.ry = st.targetRy;
          st.tx = st.targetTx;
          st.ty = st.targetTy;
        } else {
          anyMoving = true;
        }

        if (
          st.rx === 0 &&
          st.ry === 0 &&
          st.tx === 0 &&
          st.ty === 0 &&
          st.targetRx === 0 &&
          st.targetRy === 0
        ) {
          card.style.transform = '';
          tiltStates.delete(card);
        } else {
          card.style.transform = `perspective(950px) rotateX(${st.rx.toFixed(
            2
          )}deg) rotateY(${st.ry.toFixed(2)}deg) translate3d(${st.tx.toFixed(
            2
          )}px, ${st.ty.toFixed(2)}px, 0)`;
        }
      });

      if (anyMoving) {
        rafId = window.requestAnimationFrame(tickTilt);
      } else {
        rafId = null;
      }
    };

    const scheduleTilt = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tickTilt);
      }
    };

    const resetCards = () => {
      const cards = grid.querySelectorAll<HTMLElement>('[data-magic-card="true"]');
      cards.forEach((card) => {
        card.style.setProperty('--glow-intensity', '0');
        const st = tiltStates.get(card);
        if (st) {
          st.targetRx = 0;
          st.targetRy = 0;
          st.targetTx = 0;
          st.targetTy = 0;
          scheduleTilt();
        }
      });
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = '0';
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = grid.getBoundingClientRect();
      const pointerX = e.clientX;
      const pointerY = e.clientY;

      if (enableSpotlight && spotlightRef.current) {
        spotlightRef.current.style.opacity = '1';
        spotlightRef.current.style.left = `${pointerX - rect.left}px`;
        spotlightRef.current.style.top = `${pointerY - rect.top}px`;
      }

      const cards = grid.querySelectorAll<HTMLElement>('[data-magic-card="true"]');
      const proximity = spotlightRadius * 0.5;
      const fadeDistance = spotlightRadius * 0.9;

      cards.forEach((card) => {
        const cRect = card.getBoundingClientRect();
        const relX = ((pointerX - cRect.left) / Math.max(cRect.width, 1)) * 100;
        const relY = ((pointerY - cRect.top) / Math.max(cRect.height, 1)) * 100;

        card.style.setProperty('--glow-x', `${relX.toFixed(2)}%`);
        card.style.setProperty('--glow-y', `${relY.toFixed(2)}%`);
        card.style.setProperty('--glow-radius', `${spotlightRadius}px`);

        // Pointer-driven 3D bend/tilt effect when cursor hovers over this card
        if (enableTilt) {
          const inside =
            pointerX >= cRect.left &&
            pointerX <= cRect.right &&
            pointerY >= cRect.top &&
            pointerY <= cRect.bottom;

          let st = tiltStates.get(card);
          if (inside) {
            const nx = Math.max(-1, Math.min(1, (relX - 50) / 50));
            const ny = Math.max(-1, Math.min(1, (relY - 50) / 50));
            const maxDeg = Math.min(5.2, Math.max(2.0, 1500 / Math.max(cRect.width, cRect.height)));
            if (!st) {
              st = { rx: 0, ry: 0, tx: 0, ty: 0, targetRx: 0, targetRy: 0, targetTx: 0, targetTy: 0 };
              tiltStates.set(card, st);
            }
            st.targetRx = -ny * maxDeg;
            st.targetRy = nx * maxDeg;
            st.targetTx = nx * 2.5;
            st.targetTy = ny * 2.5;
            scheduleTilt();
          } else if (st) {
            st.targetRx = 0;
            st.targetRy = 0;
            st.targetTx = 0;
            st.targetTy = 0;
            scheduleTilt();
          }
        }

        if (!enableBorderGlow) {
          card.style.setProperty('--glow-intensity', '0');
          return;
        }

        const dx = Math.max(cRect.left - pointerX, 0, pointerX - cRect.right);
        const dy = Math.max(cRect.top - pointerY, 0, pointerY - cRect.bottom);
        const distance = Math.hypot(dx, dy);

        let intensity = 0;
        if (distance <= proximity) {
          intensity = 1;
        } else if (distance <= fadeDistance) {
          intensity = (fadeDistance - distance) / Math.max(fadeDistance - proximity, 1);
        }

        card.style.setProperty('--glow-intensity', intensity.toFixed(3));
      });
    };

    const handleClick = (e: MouseEvent) => {
      if (!clickEffect) return;
      const target = e.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>('[data-magic-card="true"]');
      if (!card || !grid.contains(card)) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const maxDist = Math.max(
        Math.hypot(x, y),
        Math.hypot(x - rect.width, y),
        Math.hypot(x, y - rect.height),
        Math.hypot(x - rect.width, y - rect.height)
      );

      const ripple = document.createElement('span');
      ripple.className = 'magic-bento-ripple';
      ripple.style.width = `${maxDist * 2}px`;
      ripple.style.height = `${maxDist * 2}px`;
      ripple.style.left = `${x - maxDist}px`;
      ripple.style.top = `${y - maxDist}px`;
      ripple.style.setProperty('--glow-rgb', glowColor);
      card.appendChild(ripple);

      window.setTimeout(() => {
        ripple.remove();
      }, 700);
    };

    grid.addEventListener('pointermove', handlePointerMove, { passive: true });
    grid.addEventListener('pointerleave', resetCards);
    grid.addEventListener('click', handleClick);

    return () => {
      grid.removeEventListener('pointermove', handlePointerMove);
      grid.removeEventListener('pointerleave', resetCards);
      grid.removeEventListener('click', handleClick);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enableBorderGlow, enableSpotlight, enableTilt, spotlightRadius, clickEffect, glowColor]);

  return (
    <div
      ref={gridRef}
      data-border-glow={enableBorderGlow ? 'true' : 'false'}
      data-spotlight={enableSpotlight ? 'true' : 'false'}
      data-tilt={enableTilt ? 'true' : 'false'}
      style={
        {
          '--mb-cols': columns,
          '--mb-row-height': `${rowHeight}px`,
          '--mb-gap': `${gap}px`,
          '--mb-radius': `${radius}px`,
          '--mb-spotlight-radius': `${spotlightRadius}px`,
          '--glow-rgb': glowColor
        } as React.CSSProperties
      }
      className={`magic-bento-grid ${
        enableBorderGlow ? 'magic-bento-glow-enabled' : ''
      } ${className}`}
    >
      {enableSpotlight && (
        <div ref={spotlightRef} className="magic-bento-spotlight" aria-hidden="true" />
      )}
      {children}
    </div>
  );
};

export default MagicBento;

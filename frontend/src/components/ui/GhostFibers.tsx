import React, { useEffect, useRef } from 'react';

interface GhostFibersProps {
  glowColor?: string;
  lineColor?: string;
  layers?: number;
  twist?: number;
  threads?: number;
  fiberStyle?: 'dots' | 'lines' | 'glow';
  mouseInteraction?: boolean;
}

export const GhostFibers: React.FC<GhostFibersProps> = ({
  glowColor = '#10b981', // emerald green
  lineColor = '#00ff66', // neon green
  layers = 2,
  twist = 0.9,
  threads = 48,
  fiberStyle = 'dots',
  mouseInteraction = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseInteraction || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetMouseY = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let time = 0;

    const render = () => {
      time += 0.012;
      mouseX += (targetMouseX - mouseX) * 0.04;
      mouseY += (targetMouseY - mouseY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      for (let l = 0; l < layers; l++) {
        const layerRatio = (l + 1) / layers;
        const count = Math.floor(threads / layers);
        const mouseOffsetX = (mouseX - width / 2) * 0.0006 * (l + 1);
        const mouseOffsetY = (mouseY - height / 2) * 0.0006 * (l + 1);

        for (let i = 0; i < count; i++) {
          const stepRatio = i / count;
          const angle = stepRatio * Math.PI * 2 * twist + time * (0.3 + l * 0.15);

          ctx.beginPath();
          const amp = 45 * layerRatio;

          for (let x = 0; x < width; x += 20) {
            const progress = x / width;
            const y =
              height / 2 +
              Math.sin(progress * 3.5 + angle + mouseOffsetX) * amp +
              Math.cos(progress * 1.8 - time * 0.4 + mouseOffsetY) * (amp * 0.5);

            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }

          // Minimal neon pink / neon green alternating filaments
          const isPink = i % 4 === 0;
          const isGreen = i % 4 === 2;
          ctx.strokeStyle = isPink ? glowColor : isGreen ? lineColor : '#ffffff';
          ctx.lineWidth = 0.8;
          ctx.setLineDash([2, 14]);
          ctx.globalAlpha = (isPink || isGreen ? 0.35 : 0.08) * layerRatio;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [glowColor, lineColor, layers, twist, threads, fiberStyle, mouseInteraction]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-60"
    />
  );
};

export default GhostFibers;

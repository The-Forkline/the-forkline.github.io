import React from 'react';

export const LiquidBackdrop: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black">
      {/* Subtle architectural dark-green glass refraction grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0, 255, 102, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 255, 102, 0.35) 1px, transparent 1px)',
          backgroundSize: '64px 64px'
        }}
      />

      {/* Ambient Liquid Green Refraction Orbs behind glass panels */}
      <div
        className="absolute -top-40 -left-24 w-[620px] h-[620px] rounded-full animate-orb-slow opacity-30 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(0, 255, 102, 0.55) 0%, rgba(16, 185, 129, 0.18) 55%, transparent 75%)'
        }}
      />

      <div
        className="absolute top-1/3 -right-32 w-[580px] h-[580px] rounded-full animate-orb-reverse opacity-25 blur-[140px]"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.5) 0%, rgba(0, 255, 102, 0.15) 55%, transparent 75%)'
        }}
      />

      <div
        className="absolute -bottom-48 left-1/3 w-[680px] h-[500px] rounded-full animate-orb-slow opacity-20 blur-[140px]"
        style={{
          background: 'radial-gradient(circle, rgba(57, 255, 20, 0.4) 0%, rgba(5, 150, 105, 0.15) 60%, transparent 78%)'
        }}
      />

      {/* Subtle dark vignette for deep obsidian edge contrast */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 35%, transparent 25%, rgba(0, 0, 0, 0.65) 100%)'
        }}
      />
    </div>
  );
};

export default LiquidBackdrop;


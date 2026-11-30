import React from 'react';

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  className = '',
  onClick
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl bw-panel-interactive cursor-pointer ${className}`}
    >
      {children}
    </div>
  );
};

export default BorderGlow;

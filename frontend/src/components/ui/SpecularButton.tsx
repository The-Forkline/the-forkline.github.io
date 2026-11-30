import React from 'react';

interface SpecularButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const SpecularButton: React.FC<SpecularButtonProps> = ({
  children = 'Action',
  size = 'md',
  className = '',
  onClick,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-4 py-2 text-xs font-semibold',
    lg: 'px-6 py-3 text-sm font-bold'
  }[size];

  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bw-btn-secondary cursor-pointer font-sans ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default SpecularButton;

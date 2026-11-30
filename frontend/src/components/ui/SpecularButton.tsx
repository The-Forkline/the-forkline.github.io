import React from 'react';
import { BorderGlowButton, BorderGlowButtonProps } from './BorderGlow';

interface SpecularButtonProps extends Omit<BorderGlowButtonProps, 'size'> {
  children?: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
}

export const SpecularButton: React.FC<SpecularButtonProps> = ({
  children = 'Action',
  size = 'md',
  className = '',
  ...props
}) => {
  return (
    <BorderGlowButton size={size} variant="secondary" className={className} {...props}>
      {children}
    </BorderGlowButton>
  );
};

export default SpecularButton;

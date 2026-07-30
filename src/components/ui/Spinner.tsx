import React from 'react';
import { cn } from '../../lib/utils';

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'purple' | 'white' | 'muted';
}

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-3',
  xl: 'w-12 h-12 border-4',
};

const variantClasses = {
  purple: 'border-purple-500/20 border-t-purple-500',
  white: 'border-white/20 border-t-white',
  muted: 'border-gray-700 border-t-purple-400',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  variant = 'purple',
  className,
  ...props
}) => {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className={cn(
        'inline-block animate-spin rounded-full',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};
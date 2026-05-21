import * as React from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'success' | 'warning';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-brand-primary/15 text-brand-primary border border-brand-primary/25',
  secondary: 'bg-brand-accent/15 text-brand-accent border border-brand-accent/25',
  outline: 'bg-transparent text-text-primary border border-border',
  success: 'bg-success/15 text-success border border-success/25',
  warning: 'bg-warning/15 text-warning border border-warning/25',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-cta font-semibold',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
import { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/ui';

export function Button(
  props: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost';
  }
) {
  const { className, variant = 'primary', ...rest } = props;

  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-40';

  const styles = {
    primary:
      'bg-emerald-400 text-black hover:bg-emerald-300 shadow-[0_0_0_1px_rgba(16,185,129,0.15)]',
    secondary:
      'border border-white/10 bg-white/[0.06] text-white hover:bg-white/[0.10]',
    ghost: 'text-white/80 hover:text-white hover:bg-white/[0.06]',
  };

  return <button className={cn(base, styles[variant], className)} {...rest} />;
}

'use client';

import { cn } from '@/lib/ui';

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
      <div>
        <div className="text-sm font-medium text-white">{label}</div>
        {description && <div className="mt-0.5 text-xs text-white/60">{description}</div>}
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 rounded-full border transition',
          checked
            ? 'bg-emerald-400/90 border-emerald-300/40'
            : 'bg-black/40 border-white/10'
        )}
        aria-pressed={checked}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full transition',
            checked ? 'left-5 bg-black' : 'left-0.5 bg-white/80'
          )}
        />
      </button>
    </div>
  );
}

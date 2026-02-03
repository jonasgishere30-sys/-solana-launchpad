'use client';

export function PreviewCard({
  name,
  symbol,
  description,
  imageUrl,
}: {
  name: string;
  symbol: string;
  description: string;
  imageUrl?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="text-sm font-semibold text-white">Preview</div>

      <div className="mt-4 flex items-start gap-3">
        <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-white/10 bg-black/30">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="token" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-white/40">
              IMG
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-white">
            {name || 'Your token name'}
          </div>
          <div className="text-xs text-white/60">{symbol ? `$${symbol}` : '$TICKER'}</div>
        </div>
      </div>

      <div className="mt-4 text-sm text-white/70">
        {description || 'A short description will show here.'}
      </div>
    </div>
  );
}

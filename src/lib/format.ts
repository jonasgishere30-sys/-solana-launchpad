export function toBaseUnits(ui: string, decimals: number): bigint {
  const v = ui.trim();
  if (!v) throw new Error('Enter an initial supply.');
  if (!/^\d+(\.\d+)?$/.test(v)) throw new Error('Supply must be a number.');

  const [whole, frac = ''] = v.split('.');
  const scale = BigInt(10) ** BigInt(decimals);
  const fracPadded = (frac + '0'.repeat(decimals)).slice(0, decimals);
  const fracUnits = fracPadded ? BigInt(fracPadded) : 0n;

  return BigInt(whole) * scale + fracUnits;
}

export function solscanTxUrl(sig: string, cluster: string): string {
  const c = cluster === 'mainnet-beta' ? 'mainnet' : cluster;
  const qs = c && c !== 'mainnet' ? `?cluster=${encodeURIComponent(c)}` : '';
  return `https://solscan.io/tx/${sig}${qs}`;
}

export function solscanAddressUrl(address: string, cluster: string): string {
  const c = cluster === 'mainnet-beta' ? 'mainnet' : cluster;
  const qs = c && c !== 'mainnet' ? `?cluster=${encodeURIComponent(c)}` : '';
  return `https://solscan.io/account/${address}${qs}`;
}

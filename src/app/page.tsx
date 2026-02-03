'use client';

import { useMemo, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { buildCreateTokenTransaction } from '@/lib/solana';
import { solscanAddressUrl, solscanTxUrl, toBaseUnits } from '@/lib/format';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Input, Textarea } from '@/components/Input';
import { Button } from '@/components/Button';
import { Switch } from '@/components/Switch';
import { PreviewCard } from '@/components/PreviewCard';

const DEFAULT_FEE_RECEIVER = 'H2nh59XV6ixitS5pFdsxxEQTKDS5D9Ta1jwUxNPb2yFP';

export default function Home() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  // coin details (UI only for now; metadata + LP creation later)
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [website, setWebsite] = useState('');
  const [twitter, setTwitter] = useState('');
  const [telegram, setTelegram] = useState('');

  const [decimals, setDecimals] = useState(9);
  const [supplyUi, setSupplyUi] = useState('1000000');
  // platform fee is fixed (do not allow user to edit)
  const feeSol = process.env.NEXT_PUBLIC_PLATFORM_FEE_SOL || '0.1';
  const [revokeMint, setRevokeMint] = useState(true);
  const [revokeFreeze, setRevokeFreeze] = useState(true);

  const [status, setStatus] = useState<string>('');
  const [mintAddress, setMintAddress] = useState<string>('');
  const [txSig, setTxSig] = useState<string>('');

  const feeReceiver = useMemo(() => {
    const fromEnv = process.env.NEXT_PUBLIC_FEE_RECEIVER;
    return new PublicKey(fromEnv || DEFAULT_FEE_RECEIVER);
  }, []);

  async function onCreate() {
    try {
      setStatus('');
      setMintAddress('');
      setTxSig('');

      if (!publicKey) throw new Error('Connect your wallet first.');

      const baseUnits = toBaseUnits(supplyUi, decimals);

      const fee = Math.max(0, Number(feeSol || '0'));
      const feeLamports = Math.round(fee * LAMPORTS_PER_SOL);

      setStatus('Building transaction…');
      const { tx, mint } = await buildCreateTokenTransaction(connection, {
        payer: publicKey,
        decimals,
        initialSupply: baseUnits,
        revokeMintAuthority: revokeMint,
        revokeFreezeAuthority: revokeFreeze,
        feeReceiver,
        feeLamports,
      });

      setStatus('Requesting signature…');
      const sig = await sendTransaction(tx, connection);
      setTxSig(sig);

      setStatus('Confirming…');
      await connection.confirmTransaction(sig, 'confirmed');

      setMintAddress(mint.publicKey.toBase58());
      setStatus('Done. Token mint created.');
    } catch (e: unknown) {
      const err = e as { message?: string };
      setStatus(err?.message || String(e));
    }
  }

  const cluster = process.env.NEXT_PUBLIC_SOLANA_CLUSTER || 'devnet';
  const feeLamportsPreview = Math.round(Math.max(0, Number(feeSol || '0')) * LAMPORTS_PER_SOL);
  const feeSolFixed = Math.max(0, Number(feeSol || '0'));

  return (
    <div className="min-h-screen bg-[#07090c] text-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-emerald-400/20 ring-1 ring-emerald-400/30" />
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Create new coin</h1>
                <div className="mt-1 text-sm text-white/60">
                  Choose carefully — settings can’t easily be changed once launched.
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-white/70">
              {cluster}
            </span>
            <WalletMultiButton />
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader
                title="Coin details"
                subtitle="Basic info shown to users. Metadata + LP creation will be wired next."
              />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-1">
                    <div className="text-sm font-medium text-white/80">Coin name</div>
                    <Input
                      placeholder="Name your coin"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>

                  <label className="space-y-1">
                    <div className="text-sm font-medium text-white/80">Ticker</div>
                    <Input
                      placeholder="Add a ticker (e.g. DOGE)"
                      value={symbol}
                      onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <div className="text-sm font-medium text-white/80">Description (optional)</div>
                    <Textarea
                      rows={3}
                      placeholder="Write a short description"
                      value={description}
                      onChange={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <div className="text-sm font-medium text-white/80">Image URL (optional)</div>
                    <Input
                      placeholder="https://…"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                    <div className="text-xs text-white/50">
                      (For now this is just preview UI. We’ll add Metaplex metadata upload next.)
                    </div>
                  </label>

                  <details className="sm:col-span-2">
                    <summary className="cursor-pointer text-sm text-white/70 hover:text-white">
                      Add social links (optional)
                    </summary>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <label className="space-y-1">
                        <div className="text-xs font-medium text-white/70">Website</div>
                        <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://…" />
                      </label>
                      <label className="space-y-1">
                        <div className="text-xs font-medium text-white/70">Twitter/X</div>
                        <Input value={twitter} onChange={(e) => setTwitter(e.target.value)} placeholder="@handle" />
                      </label>
                      <label className="space-y-1">
                        <div className="text-xs font-medium text-white/70">Telegram</div>
                        <Input value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder="t.me/..." />
                      </label>
                    </div>
                  </details>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Token parameters"
                subtitle="These affect the on-chain mint and initial minting."
              />
              <CardBody>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-1">
                    <div className="text-sm font-medium text-white/80">Decimals</div>
                    <Input
                      type="number"
                      min={0}
                      max={9}
                      value={String(decimals)}
                      onChange={(e) => setDecimals(Number(e.target.value))}
                    />
                    <div className="text-xs text-white/50">Typical SPL tokens use 9 decimals.</div>
                  </label>

                  <label className="space-y-1">
                    <div className="text-sm font-medium text-white/80">Initial supply</div>
                    <Input
                      value={supplyUi}
                      onChange={(e) => setSupplyUi(e.target.value)}
                      placeholder="1000000"
                    />
                    <div className="text-xs text-white/50">UI units (e.g., 1,000,000 tokens).</div>
                  </label>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Switch
                    checked={revokeMint}
                    onChange={setRevokeMint}
                    label="Revoke mint authority"
                    description="Prevents additional minting later."
                  />
                  <Switch
                    checked={revokeFreeze}
                    onChange={setRevokeFreeze}
                    label="Revoke freeze authority"
                    description="Prevents freezing token accounts."
                  />
                </div>

                <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-white">Platform fee</div>
                      <div className="text-xs text-white/50">
                        Receiver:{' '}
                        <a
                          className="font-mono underline-offset-4 hover:underline"
                          href={solscanAddressUrl(feeReceiver.toBase58(), cluster)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {feeReceiver.toBase58()}
                        </a>
                      </div>
                    </div>

                    <div className="w-full max-w-xs space-y-1">
                      <div className="text-sm font-medium text-white/80">Fee (fixed)</div>
                      <div className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white">
                        {feeSolFixed.toFixed(3)} SOL
                      </div>
                      <div className="text-xs text-white/50">
                        You’ll see ~{feeLamportsPreview} lamports transferred in the tx.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button onClick={onCreate} disabled={!publicKey}>
                    Create coin
                  </Button>
                  {status && <div className="text-sm text-white/70">Status: {status}</div>}
                </div>

                {(mintAddress || txSig) && (
                  <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4 text-sm">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <div className="text-xs font-semibold text-white/60">Mint address</div>
                        {mintAddress ? (
                          <a
                            className="mt-1 block font-mono break-all underline-offset-4 hover:underline"
                            href={solscanAddressUrl(mintAddress, cluster)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {mintAddress}
                          </a>
                        ) : (
                          <div className="mt-1 text-white/40">—</div>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-white/60">Transaction</div>
                        {txSig ? (
                          <a
                            className="mt-1 block font-mono break-all underline-offset-4 hover:underline"
                            href={solscanTxUrl(txSig, cluster)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {txSig}
                          </a>
                        ) : (
                          <div className="mt-1 text-white/40">—</div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-white/50">
                      Next: we’ll add in-app liquidity pool creation after selecting a DEX.
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Liquidity pool" subtitle="Coming next (DEX-specific)." />
              <CardBody>
                <ol className="list-decimal space-y-1 pl-5 text-sm text-white/70">
                  <li>Create the token and copy the mint address.</li>
                  <li>Create a pool on your DEX (Raydium/Orca/Meteora).</li>
                  <li>Deposit initial liquidity and confirm.</li>
                </ol>
              </CardBody>
            </Card>
          </div>

          <aside className="space-y-6">
            <PreviewCard
              name={name}
              symbol={symbol}
              description={description}
              imageUrl={imageUrl || undefined}
            />

            <Card>
              <CardHeader title="Safety" subtitle="Non-custodial by design." />
              <CardBody>
                <ul className="list-disc space-y-1 pl-5 text-sm text-white/70">
                  <li>We never see your private keys.</li>
                  <li>No profit promises; you sign everything.</li>
                  <li>Authority revokes are recommended for trust.</li>
                </ul>
              </CardBody>
            </Card>
          </aside>
        </div>

        <footer className="mt-10 flex flex-col gap-2 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} Solana Launchpad</div>
          <div>Production: solana-launchpad-sigma.vercel.app</div>
        </footer>
      </div>
    </div>
  );
}

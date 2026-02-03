'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { buildCreateTokenTransaction } from '@/lib/solana';
import { solscanAddressUrl, solscanTxUrl, toBaseUnits } from '@/lib/format';

const DEFAULT_FEE_RECEIVER = 'H2nh59XV6ixitS5pFdsxxEQTKDS5D9Ta1jwUxNPb2yFP';

export default function Home() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  const [decimals, setDecimals] = useState(9);
  const [supplyUi, setSupplyUi] = useState('1000000');
  const [feeSol, setFeeSol] = useState('0.05');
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

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">Solana Launchpad</h1>
              <span className="rounded-full border bg-white px-2 py-0.5 text-xs text-zinc-600">
                {cluster}
              </span>
            </div>
            <p className="max-w-2xl text-sm text-zinc-600">
              Non-custodial SPL token creation. You connect your wallet and sign every transaction.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              className="text-sm text-zinc-600 underline-offset-4 hover:underline"
              href="#"
              onClick={(e) => e.preventDefault()}
              title="Docs coming soon"
            >
              Docs
            </Link>
            <WalletMultiButton />
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Create token</h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Configure mint details and (optionally) revoke authorities for trust.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <div className="text-sm font-medium">Decimals</div>
                <input
                  className="w-full rounded-lg border px-3 py-2"
                  type="number"
                  min={0}
                  max={9}
                  value={decimals}
                  onChange={(e) => setDecimals(Number(e.target.value))}
                />
                <div className="text-xs text-zinc-500">Typical SPL tokens use 9 decimals.</div>
              </label>

              <label className="space-y-1">
                <div className="text-sm font-medium">Initial supply</div>
                <input
                  className="w-full rounded-lg border px-3 py-2"
                  type="text"
                  value={supplyUi}
                  onChange={(e) => setSupplyUi(e.target.value)}
                  placeholder="1000000"
                />
                <div className="text-xs text-zinc-500">UI units (e.g., 1,000,000 tokens).</div>
              </label>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2 rounded-lg border bg-zinc-50 px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={revokeMint}
                  onChange={(e) => setRevokeMint(e.target.checked)}
                />
                <span>
                  <span className="font-medium">Revoke mint authority</span>
                  <span className="block text-xs text-zinc-500">Prevents additional minting later.</span>
                </span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border bg-zinc-50 px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={revokeFreeze}
                  onChange={(e) => setRevokeFreeze(e.target.checked)}
                />
                <span>
                  <span className="font-medium">Revoke freeze authority</span>
                  <span className="block text-xs text-zinc-500">Prevents freezing user accounts.</span>
                </span>
              </label>
            </div>

            <div className="mt-6 rounded-xl border bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-semibold">Platform fee</div>
                  <div className="text-xs text-zinc-500">
                    Fee receiver:{' '}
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

                <label className="w-full max-w-xs space-y-1">
                  <div className="text-sm font-medium">Fee (SOL)</div>
                  <input
                    className="w-full rounded-lg border px-3 py-2"
                    type="text"
                    value={feeSol}
                    onChange={(e) => setFeeSol(e.target.value)}
                    placeholder="0.05"
                  />
                  <div className="text-xs text-zinc-500">
                    You’ll see a transfer of ~{feeLamportsPreview} lamports in the transaction.
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={onCreate}
                disabled={!publicKey}
                className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-40"
              >
                Create token
              </button>
              {status && <div className="text-sm text-zinc-700">Status: {status}</div>}
            </div>

            {(mintAddress || txSig) && (
              <div className="mt-6 rounded-xl border bg-zinc-50 p-4 text-sm">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-xs font-semibold text-zinc-600">Mint address</div>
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
                      <div className="mt-1 text-zinc-500">—</div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-zinc-600">Transaction</div>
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
                      <div className="mt-1 text-zinc-500">—</div>
                    )}
                  </div>
                </div>

                <div className="mt-3 text-xs text-zinc-600">
                  Next: create a liquidity pool on your preferred DEX using the mint above.
                </div>
              </div>
            )}
          </section>

          <aside className="space-y-6">
            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <h3 className="text-sm font-semibold">Liquidity pool</h3>
              <p className="mt-2 text-sm text-zinc-600">
                In-app pool creation is coming next. It’s DEX-specific (Raydium/Orca/Meteora).
              </p>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-zinc-700">
                <li>Create the token and copy the mint address.</li>
                <li>Open your DEX and choose “Create pool / Add liquidity”.</li>
                <li>Pair with SOL or USDC and confirm.</li>
              </ol>
            </section>

            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <h3 className="text-sm font-semibold">Security notes</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-zinc-700">
                <li>Non-custodial: we never see your private keys.</li>
                <li>No profit promises. You control every transaction.</li>
                <li>Revoking mint/freeze is recommended for trust.</li>
              </ul>
            </section>
          </aside>
        </div>

        <footer className="mt-10 flex flex-col gap-2 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} Solana Launchpad</div>
          <div>Cluster: {cluster}</div>
        </footer>
      </div>
    </div>
  );
}

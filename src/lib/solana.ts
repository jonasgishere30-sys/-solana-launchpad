import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
} from '@solana/web3.js';
import {
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
  AuthorityType,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  createSetAuthorityInstruction,
} from '@solana/spl-token';

export type CreateTokenParams = {
  payer: PublicKey;
  name?: string; // reserved for metadata (v2)
  symbol?: string; // reserved for metadata (v2)
  decimals: number;
  initialSupply: bigint; // base units
  revokeMintAuthority: boolean;
  revokeFreezeAuthority: boolean;
  feeReceiver?: PublicKey;
  feeLamports?: number;
};

export async function buildCreateTokenTransaction(
  connection: Connection,
  params: CreateTokenParams
): Promise<{ tx: Transaction; mint: Keypair; ata: PublicKey }> {
  const mint = Keypair.generate();

  const lamportsForMint = await connection.getMinimumBalanceForRentExemption(
    MINT_SIZE
  );

  const mintAuthority = params.payer;
  const freezeAuthority = params.revokeFreezeAuthority ? null : params.payer;

  const tx = new Transaction();

  tx.add(
    SystemProgram.createAccount({
      fromPubkey: params.payer,
      newAccountPubkey: mint.publicKey,
      space: MINT_SIZE,
      lamports: lamportsForMint,
      programId: TOKEN_PROGRAM_ID,
    })
  );

  tx.add(
    createInitializeMintInstruction(
      mint.publicKey,
      params.decimals,
      mintAuthority,
      freezeAuthority
    )
  );

  const ata = await getAssociatedTokenAddress(mint.publicKey, params.payer);
  tx.add(
    createAssociatedTokenAccountInstruction(
      params.payer,
      ata,
      params.payer,
      mint.publicKey
    )
  );

  if (params.initialSupply > 0n) {
    tx.add(
      createMintToInstruction(
        mint.publicKey,
        ata,
        params.payer,
        params.initialSupply
      )
    );
  }

  // Optional: revoke authorities for trust.
  if (params.revokeMintAuthority) {
    tx.add(
      createSetAuthorityInstruction(
        mint.publicKey,
        params.payer,
        AuthorityType.MintTokens,
        null
      )
    );
  }

  if (params.revokeFreezeAuthority) {
    // Note: if freezeAuthority was set to null at init, this is a no-op.
    tx.add(
      createSetAuthorityInstruction(
        mint.publicKey,
        params.payer,
        AuthorityType.FreezeAccount,
        null
      )
    );
  }

  if (params.feeReceiver && params.feeLamports && params.feeLamports > 0) {
    tx.add(
      SystemProgram.transfer({
        fromPubkey: params.payer,
        toPubkey: params.feeReceiver,
        lamports: params.feeLamports,
      })
    );
  }

  tx.feePayer = params.payer;
  const latest = await connection.getLatestBlockhash();
  tx.recentBlockhash = latest.blockhash;

  // Note: wallet will sign; mint keypair must also sign.
  tx.partialSign(mint);

  return { tx, mint, ata };
}

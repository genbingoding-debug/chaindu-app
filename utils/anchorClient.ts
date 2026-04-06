import * as anchor from "@coral-xyz/anchor";
import { Connection, PublicKey } from "@solana/web3.js";
import idl from "../idl/idl.json"; 

// GANTI DENGAN PROGRAM ID ASLI ANDA
export const PROGRAM_ID = new PublicKey("HCgq9hkD9jnVS6T622G9uZSRBnpce1zBVGy1EHMepoVE");

export const getProvider = (wallet: anchor.Wallet, connection: Connection) => {
  const provider = new anchor.AnchorProvider(
    connection,
    wallet,
    anchor.AnchorProvider.defaultOptions()
  );
  anchor.setProvider(provider);
  return provider;
};

export const getProgram = (provider: anchor.AnchorProvider) => {
  // Di versi 0.29.0, format ini adalah yang paling stabil dan dijamin jalan
  return new anchor.Program(idl as anchor.Idl, PROGRAM_ID, provider);
};
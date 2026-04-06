'use client';

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useAnchorWallet, useConnection } from '@solana/wallet-adapter-react';
import { useEffect, useState } from 'react';
import * as anchor from "@coral-xyz/anchor";
import { getProgram, getProvider } from '../utils/anchorClient';

export default function Home() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const [isMounted, setIsMounted] = useState(false);
  
  const [courseName, setCourseName] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { setIsMounted(true); }, []);

  const handleCreateTask = async () => {
    if (!wallet) return alert("Hubungkan wallet dulu!");
    if (!courseName || !taskTitle) return alert("Mohon isi mata kuliah dan judul tugas!");
    
    setLoading(true);

    try {
      const provider = getProvider(wallet as anchor.Wallet, connection);
      const program = getProgram(provider);

      const deadlineTimestamp = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60);
      const deadlineBN = new anchor.BN(deadlineTimestamp);

      // 1. MENCARI ALAMAT PDA (Sesuai persis dengan 'seeds' di Rust Anda)
      // Kita pakai anchor.utils.bytes.utf8.encode agar aman di Next.js (tidak error Buffer)
      const [taskAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
        [
          anchor.utils.bytes.utf8.encode("task"),
          wallet.publicKey.toBuffer(),
          anchor.utils.bytes.utf8.encode(courseName),
          anchor.utils.bytes.utf8.encode(taskTitle),
        ],
        program.programId
      );

      // 2. MENGIRIM TRANSAKSI KE SMART CONTRACT
      await program.methods
        .createTask(courseName, taskTitle, deadlineBN)
        .accounts({
          taskAccount: taskAccountPda, // Menggunakan hasil perhitungan PDA
          lecturer: wallet.publicKey, 
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        // .signers() DIHAPUS karena PDA tidak perlu tanda tangan manual!
        .rpc();

      alert("Berhasil! Tugas tersimpan di blockchain Solana!");
      setCourseName("");
      setTaskTitle("");
    } catch (error) {
      console.error("Gagal mengirim tugas:", error);
      alert("Gagal. Coba ganti Judul/Matkul karena PDA dengan nama ini mungkin sudah ada, atau cek Console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-10 bg-white text-black">
      <div className="max-w-md w-full text-center shadow-lg p-8 rounded-xl border border-gray-100">
        <h1 className="text-3xl font-extrabold mb-2 text-blue-700">Dosen Dashboard</h1>
        <p className="mb-6 text-gray-500">Buat Tugas Baru untuk Mahasiswa</p>

        <div className="flex justify-center mb-6">
          {isMounted && <WalletMultiButton />}
        </div>

        {isMounted && wallet && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Contoh: Pemrograman Web3"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Judul Tugas..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
            
            <button
              onClick={handleCreateTask}
              disabled={loading}
              className={`w-full p-3 rounded-lg font-bold text-white transition ${
                loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? "Menulis ke Blockchain..." : "Buat Tugas Baru"}
            </button>
            <p className="text-xs text-gray-400 mt-2">*Deadline otomatis diatur 7 hari dari sekarang</p>
          </div>
        )}
      </div>
    </main>
  );
}
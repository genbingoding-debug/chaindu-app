'use client';

import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { useMemo } from 'react';

// Import CSS standar untuk tombol wallet bawaan Solana
import '@solana/wallet-adapter-react-ui/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Kita menggunakan jaringan Devnet Solana untuk testing
  const endpoint = 'https://api.devnet.solana.com'; 
  
  // Menginisialisasi wallet yang didukung (dalam hal ini Phantom)
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  return (
    <html lang="id">
      <body>
        <ConnectionProvider endpoint={endpoint}>
          <WalletProvider wallets={wallets} autoConnect>
            <WalletModalProvider>
              {/* Seluruh halaman web akan dirender di dalam sini */}
              {children}
            </WalletModalProvider>
          </WalletProvider>
        </ConnectionProvider>
      </body>
    </html>
  );
}
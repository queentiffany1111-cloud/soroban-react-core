import type { Metadata } from 'next';
import { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Soroban React Core - Demo',
  description: 'Production-ready React library for Stellar Soroban dApps',
  authors: [{ name: 'Stellar Community' }],
  keywords: [
    'stellar',
    'soroban',
    'react',
    'web3',
    'blockchain',
    'dapp',
    'hooks',
  ],
  openGraph: {
    title: 'Soroban React Core',
    description: 'Build Stellar dApps with React hooks and components',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

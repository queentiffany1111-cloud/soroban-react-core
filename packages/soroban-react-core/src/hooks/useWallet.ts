import { useCallback, useEffect, useState } from 'react';
import { useSoroban } from '../contexts/index.js';
import { WalletType } from '../types/index.js';

/**
 * Hook for wallet connection and management
 *
 * @returns Wallet connection state and methods
 *
 * @example
 * ```tsx
 * const { isConnected, address, connect, disconnect } = useWallet();
 * ```
 */
export const useWallet = () => {
  const { wallet, connectWallet, disconnectWallet } = useSoroban();
  const [isReady, setIsReady] = useState<boolean>(false);

  /**
   * Check if wallet extension is available
   */
  useEffect(() => {
    const checkWalletAvailability = (): void => {
      setIsReady(typeof window !== 'undefined' && !!window?.freighterApi);
    };

    checkWalletAvailability();
    window?.addEventListener('freighterLoaded', checkWalletAvailability);

    return () => {
      window?.removeEventListener('freighterLoaded', checkWalletAvailability);
    };
  }, []);

  /**
   * Connect to specified wallet
   */
  const connect = useCallback(
    async (walletType: WalletType = 'freighter'): Promise<void> => {
      await connectWallet(walletType);
    },
    [connectWallet]
  );

  /**
   * Disconnect wallet
   */
  const disconnect = useCallback((): void => {
    disconnectWallet();
  }, [disconnectWallet]);

  /**
   * Sign message with wallet (requires connection)
   */
  const signMessage = useCallback(
    async (message: string): Promise<string> => {
      if (!wallet.isConnected) {
        throw new Error('Wallet not connected');
      }

      if (wallet.walletType !== 'freighter') {
        throw new Error('signMessage only supported for Freighter');
      }

      if (!window?.freighterApi) {
        throw new Error('Freighter API not available');
      }

      // For message signing, we'd need a dedicated Freighter method
      // This is a placeholder for future implementation
      throw new Error('Message signing not yet implemented');
    },
    [wallet.isConnected, wallet.walletType]
  );

  return {
    address: wallet.address,
    isConnected: wallet.isConnected,
    isConnecting: wallet.isConnecting,
    isReady,
    error: wallet.error,
    walletType: wallet.walletType,
    connect,
    disconnect,
    signMessage,
  };
};

/**
 * Declare Freighter API on window object
 */
declare global {
  interface Window {
    freighterApi?: {
      signTransaction(
        xdr: string,
        opts?: { network?: string; frontiers?: number }
      ): Promise<string>;
      getPublicKey(): Promise<string>;
      isConnected(): Promise<boolean>;
      getNetwork(): Promise<{ networkPassphrase: string; horizonUrl: string }>;
      signAuthEntry(xdr: string): Promise<string>;
      submitTransaction(xdr: string): Promise<{ hash: string; ledger: number }>;
    };
  }
}

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  SorobanContextValue,
  WalletConnectionInfo,
  WalletType,
  NetworkConfig,
  WalletStatus,
} from '../types/index.js';

/**
 * Default Testnet configuration
 */
const TESTNET_CONFIG: NetworkConfig = {
  name: 'testnet',
  rpcUrl: 'https://soroban-testnet.stellar.org/',
  networkPassphrase: 'Test SDF Network ; September 2015',
  horizonUrl: 'https://horizon-testnet.stellar.org',
};

/**
 * Default Mainnet configuration
 */
const MAINNET_CONFIG: NetworkConfig = {
  name: 'mainnet',
  rpcUrl: 'https://soroban-mainnet.stellar.org/',
  networkPassphrase: 'Public Global Stellar Network ; September 2015',
  horizonUrl: 'https://horizon.stellar.org',
};

/**
 * Soroban context for global state management
 */
const SorobanContext = createContext<SorobanContextValue | undefined>(undefined);

interface SorobanProviderProps {
  children: React.ReactNode;
  network?: NetworkConfig;
  autoConnectWallet?: boolean;
}

/**
 * Provider component managing Soroban state and wallet connections
 *
 * @example
 * ```tsx
 * <SorobanProvider network={TESTNET_CONFIG}>
 *   <App />
 * </SorobanProvider>
 * ```
 */
export const SorobanProvider: React.FC<SorobanProviderProps> = ({
  children,
  network = TESTNET_CONFIG,
  autoConnectWallet = false,
}) => {
  const [currentNetwork, setCurrentNetwork] = useState<NetworkConfig>(network);
  const [wallet, setWallet] = useState<WalletConnectionInfo>({
    address: '',
    status: 'disconnected',
    error: null,
    walletType: null,
    isConnecting: false,
    isConnected: false,
  });

  /**
   * Connect to wallet via Freighter API
   */
  const connectWallet = useCallback(async (walletType: WalletType): Promise<void> => {
    setWallet((prev) => ({
      ...prev,
      isConnecting: true,
      status: 'connecting' as WalletStatus,
      error: null,
    }));

    try {
      if (walletType === 'freighter') {
        if (!window?.freighterApi) {
          throw new Error(
            'Freighter wallet not detected. Please install the Freighter extension.'
          );
        }

        const publicKey = await window.freighterApi.getPublicKey();
        if (!publicKey) {
          throw new Error('Failed to retrieve public key from wallet');
        }

        setWallet({
          address: publicKey,
          status: 'connected',
          error: null,
          walletType: 'freighter',
          isConnecting: false,
          isConnected: true,
        });
      } else if (walletType === 'xbull') {
        throw new Error('xBull integration not yet implemented');
      } else if (walletType === 'hana') {
        throw new Error('Hana integration not yet implemented');
      } else {
        throw new Error(`Unknown wallet type: ${walletType}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';
      setWallet({
        address: '',
        status: 'error',
        error: errorMessage,
        walletType,
        isConnecting: false,
        isConnected: false,
      });
    }
  }, []);

  /**
   * Disconnect wallet
   */
  const disconnectWallet = useCallback((): void => {
    setWallet({
      address: '',
      status: 'disconnected',
      error: null,
      walletType: null,
      isConnecting: false,
      isConnected: false,
    });
  }, []);

  /**
   * Switch network
   */
  const switchNetwork = useCallback((newNetwork: NetworkConfig): void => {
    setCurrentNetwork(newNetwork);
  }, []);

  /**
   * Auto-connect wallet on mount if enabled
   */
  useEffect(() => {
    if (autoConnectWallet && !wallet.isConnected) {
      connectWallet('freighter').catch(() => {
        // Silently fail auto-connect
      });
    }
  }, [autoConnectWallet]);

  const value: SorobanContextValue = {
    network: currentNetwork,
    wallet,
    connectWallet,
    disconnectWallet,
    switchNetwork,
  };

  return <SorobanContext.Provider value={value}>{children}</SorobanContext.Provider>;
};

/**
 * Hook to access Soroban context
 *
 * @returns Soroban context value
 * @throws Error if used outside SorobanProvider
 *
 * @example
 * ```tsx
 * const { wallet, connectWallet } = useSoroban();
 * ```
 */
export const useSoroban = (): SorobanContextValue => {
  const context = useContext(SorobanContext);
  if (!context) {
    throw new Error('useSoroban must be used within SorobanProvider');
  }
  return context;
};

/**
 * Export network configurations
 */
export { TESTNET_CONFIG, MAINNET_CONFIG };

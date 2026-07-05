'use client';

import { useWallet } from '@soroban-react-core/library';
import styles from './WalletConnectButton.module.css';

export function WalletConnectButton(): JSX.Element {
  const { address, isConnected, isConnecting, isReady, error, connect, disconnect } =
    useWallet();

  const handleConnect = async (): Promise<void> => {
    try {
      await connect('freighter');
    } catch (err) {
      console.error('Connection failed:', err);
    }
  };

  if (!isReady) {
    return (
      <button className={styles.button} disabled>
        Wallet Not Detected
      </button>
    );
  }

  if (isConnected) {
    return (
      <div className={styles.container}>
        <span className={styles.address}>
          {address.slice(0, 8)}...{address.slice(-8)}
        </span>
        <button className={`${styles.button} ${styles.disconnect}`} onClick={disconnect}>
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <button
        className={`${styles.button} ${styles.connect}`}
        onClick={handleConnect}
        disabled={isConnecting}
      >
        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </button>
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
}

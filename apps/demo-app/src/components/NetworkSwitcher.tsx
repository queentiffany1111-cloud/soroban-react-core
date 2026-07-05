'use client';

import { useSoroban, TESTNET_CONFIG, MAINNET_CONFIG } from '@soroban-react-core/library';
import styles from './NetworkSwitcher.module.css';

export function NetworkSwitcher(): JSX.Element {
  const { network, switchNetwork } = useSoroban();

  return (
    <div className={styles.switcher}>
      <label htmlFor="network-select">Network:</label>
      <select
        id="network-select"
        value={network.name}
        onChange={(e) => {
          if (e.target.value === 'testnet') {
            switchNetwork(TESTNET_CONFIG);
          } else if (e.target.value === 'mainnet') {
            switchNetwork(MAINNET_CONFIG);
          }
        }}
      >
        <option value="testnet">Testnet</option>
        <option value="mainnet">Mainnet</option>
      </select>
      <span className={styles.info}>
        RPC: <code>{network.rpcUrl}</code>
      </span>
    </div>
  );
}

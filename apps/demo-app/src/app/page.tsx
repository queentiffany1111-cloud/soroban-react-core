'use client';

import { SorobanProvider, TESTNET_CONFIG } from '@soroban-react-core/library';
import { WalletConnectButton, CounterDashboard, NetworkSwitcher } from '@/components';

function PageContent(): JSX.Element {
  return (
    <div className="container">
      <header style={{ paddingTop: '40px', paddingBottom: '40px', textAlign: 'center' }}>
        <h1>Soroban React Core</h1>
        <p style={{ fontSize: '18px', marginBottom: '24px' }}>
          Production-Ready React Library for Stellar Soroban dApps
        </p>
      </header>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="card">
          <NetworkSwitcher />
        </div>

        <div className="card">
          <h2>Wallet Connection</h2>
          <WalletConnectButton />
        </div>

        <CounterDashboard />

        <div className="card">
          <h2>About This Demo</h2>
          <p>
            This demonstration showcases the core features of the Soroban React Core library:
          </p>
          <ul>
            <li>
              <strong>Wallet Integration:</strong> Seamlessly connect to Freighter and manage
              wallet state
            </li>
            <li>
              <strong>Network Switching:</strong> Toggle between Testnet and Mainnet with
              automatic RPC endpoint configuration
            </li>
            <li>
              <strong>Contract Interaction:</strong> Invoke smart contract functions with
              automatic XDR serialization
            </li>
            <li>
              <strong>Transaction Lifecycle:</strong> Full simulation, signing, submission, and
              polling
            </li>
          </ul>

          <h3 style={{ marginTop: '24px' }}>Getting Started</h3>
          <ol>
            <li>Install Freighter wallet extension for your browser</li>
            <li>Click "Connect Wallet" to authorize this dApp</li>
            <li>Interact with the counter contract to see transactions in action</li>
            <li>View transaction hashes and statuses as they complete</li>
          </ol>

          <h3 style={{ marginTop: '24px' }}>Feature Highlights</h3>
          <ul>
            <li>🔐 Multi-wallet support (Freighter, xBull, Hana)</li>
            <li>📦 Type-safe contract arguments</li>
            <li>⚡ Automatic fee estimation</li>
            <li>🪝 React Hooks for wallet and contract management</li>
            <li>🌐 Network flexibility and custom endpoints</li>
            <li>🛡️ Strong TypeScript support</li>
            <li>📊 Human-readable error messages</li>
          </ul>

          <h3 style={{ marginTop: '24px' }}>Documentation</h3>
          <p>
            For comprehensive documentation, API reference, and advanced usage patterns, visit
            the{' '}
            <a
              href="https://github.com/stellar/soroban-react-core"
              target="_blank"
              rel="noopener noreferrer"
            >
              Soroban React Core GitHub repository
            </a>
            .
          </p>
        </div>

        <footer style={{ textAlign: 'center', padding: '40px 0', color: 'white' }}>
          <p>
            Built with ❤️ for the Stellar community | Stellar Ecosystem Infrastructure
            Initiative
          </p>
        </footer>
      </div>
    </div>
  );
}

export default function Page(): JSX.Element {
  return (
    <SorobanProvider network={TESTNET_CONFIG} autoConnectWallet={false}>
      <PageContent />
    </SorobanProvider>
  );
}

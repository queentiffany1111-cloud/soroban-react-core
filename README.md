# soroban-react-core

Production-ready React Hook and Component Library for Stellar Soroban dApps.

> **Dramatically lower the barrier to entry for React and Next.js developers building decentralized applications on Stellar using Soroban smart contracts.**

## 🎯 Problem Statement

React developers entering the Stellar ecosystem face steep friction points:

- **Wallet Management**: Multiple wallet providers (Freighter, xBull, Hana) require different connection patterns
- **XDR Serialization**: Manual handling of Soroban XDR serialization/deserialization is error-prone
- **Transaction Lifecycle**: Simulation, fee estimation, signing, and submission require low-level RPC coordination
- **State Management**: Mapping raw Rust contract invocations to clean React state (loading, error, success)

**soroban-react-core** eliminates this friction through clean, reactive hooks and components.

## ✨ Key Features

- **🔐 Wallet Abstraction**: Seamless multi-wallet support with automatic connection handling
- **📦 XDR Serialization**: Type-safe contract argument handling and response parsing
- **⚡ Transaction Management**: Complete lifecycle support (simulation → signing → submission → polling)
- **🪝 React Hooks**: Clean, reactive interface via `useWallet`, `useContract`, `useTransaction`
- **🌐 Network Flexibility**: Support for Testnet, Mainnet, and custom networks
- **🛡️ Type Safety**: Full TypeScript support with strict type checking (no implicit `any`)
- **📊 Error Handling**: Human-readable error messages from Soroban RPC
- **🚀 Production-Ready**: Battle-tested patterns for error handling and state management
- **📚 Comprehensive**: Complete example contract and demo application included

## 🏗️ Repository Structure

```
soroban-react-core/
├── contracts/
│   └── example_counter/                # Reference Soroban contract
│       ├── src/lib.rs                  # Contract implementation
│       ├── Cargo.toml
│       └── README.md
├── packages/
│   └── soroban-react-core/             # Core React library
│       ├── src/
│       │   ├── contexts/               # SorobanProvider context
│       │   ├── hooks/                  # useWallet, useContract, useTransaction
│       │   ├── types/                  # TypeScript interfaces
│       │   └── utils/                  # XDR utilities, RPC client
│       ├── package.json
│       └── tsconfig.json
├── apps/
│   └── demo-app/                       # Next.js showcase application
│       ├── src/
│       │   ├── app/                    # App Router layout
│       │   └── components/             # React components
│       ├── package.json
│       └── next.config.js
├── scripts/
│   ├── deploy.sh                       # Contract deployment script
│   └── setup.sh                        # Environment setup
├── package.json                        # Monorepo configuration
├── turbo.json                          # Turborepo pipeline
└── README.md                           # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- Rust (for contract development)
- Soroban CLI (for deployment)
- Freighter wallet browser extension

### Installation

```bash
# Clone the repository
git clone https://github.com/stellar/soroban-react-core.git
cd soroban-react-core

# Run setup script (installs dependencies, builds library)
bash scripts/setup.sh

# Or manually:
npm install
npm run build
```

### Development

```bash
# Start demo app in development mode
npm run dev --workspace=demo-app

# Open http://localhost:3000 in your browser
```

### Deploy Contract

```bash
# Set your secret key (testnet account)
export SOROBAN_SECRET_KEY=SAAAA...

# Deploy counter contract to Testnet
bash scripts/deploy.sh testnet

# For Mainnet:
bash scripts/deploy.sh mainnet
```

## 📖 Usage Guide

### 1. Wrap Your App with SorobanProvider

```tsx
import { SorobanProvider, TESTNET_CONFIG } from '@soroban-react-core/library';
import App from './App';

export default function Root() {
  return (
    <SorobanProvider network={TESTNET_CONFIG} autoConnectWallet={true}>
      <App />
    </SorobanProvider>
  );
}
```

### 2. Connect Wallet

```tsx
import { useWallet } from '@soroban-react-core/library';

export function WalletStatus() {
  const { isConnected, address, connect, disconnect, error } = useWallet();

  return (
    <div>
      {isConnected ? (
        <>
          <p>Connected: {address.slice(0, 8)}...</p>
          <button onClick={disconnect}>Disconnect</button>
        </>
      ) : (
        <button onClick={() => connect('freighter')}>
          Connect Wallet
        </button>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
```

### 3. Interact with Contract

```tsx
import { useContract, useTransaction } from '@soroban-react-core/library';

const CONTRACT_ID = 'CBQHD3V2H2U5U7Y...';

const counterAbi = {
  get: { type: 'read', params: [] },
  increment: { type: 'write', params: [] },
  add: { type: 'write', params: ['i32'] },
};

export function Counter() {
  const contract = useContract(CONTRACT_ID, counterAbi);
  const { submit, loading, error } = useTransaction();

  const handleIncrement = async () => {
    try {
      const result = await (contract.increment as any)([]);
      console.log('Transaction:', result.hash);
    } catch (err) {
      console.error('Failed:', err);
    }
  };

  return (
    <div>
      <button onClick={handleIncrement} disabled={loading}>
        {loading ? 'Processing...' : 'Increment'}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}
```

## 🪝 Available Hooks

### `useSoroban()`
Access global Soroban context (network, wallet state, connection methods)

```tsx
const { network, wallet, connectWallet, switchNetwork } = useSoroban();
```

### `useWallet()`
Manage wallet connection and authentication

```tsx
const { address, isConnected, connect, disconnect } = useWallet();
```

### `useContract(contractId, abi)`
Interact with Soroban smart contracts

```tsx
const contract = useContract(contractId, counterAbi);
const result = await contract.increment([]);
```

### `useContractRead(contractId, method, args, enabled)`
Read contract state without signing

```tsx
const { data, loading, error, refetch } = useContractRead(
  contractId,
  'get',
  []
);
```

### `useTransaction()`
Manage transaction lifecycle (simulation, signing, submission, polling)

```tsx
const { submit, loading, error, result } = useTransaction();
const result = await submit(tx);
```

### `useTransactionSimulation()`
Simulate transactions to estimate fees

```tsx
const { simulate, minFee, error } = useTransactionSimulation();
await simulate(tx);
```

## 📦 Utilities

### XDR Utilities
```tsx
import {
  toContractArg,
  fromContractValue,
  parseRpcError,
  getMinimumFee,
} from '@soroban-react-core/library';

const arg = toContractArg('hello');
const value = fromContractValue(scval);
const error = parseRpcError(rpcError);
```

### RPC Client
```tsx
import { SorobanRpcClient } from '@soroban-react-core/library';

const client = new SorobanRpcClient('https://soroban-testnet.stellar.org/');
const result = await client.simulateTransaction(tx);
const hash = await client.sendTransaction(tx);
const status = await client.getTransaction(hash);
```

## 🔗 Network Configuration

### Testnet (Default)
```tsx
import { TESTNET_CONFIG } from '@soroban-react-core/library';

<SorobanProvider network={TESTNET_CONFIG} />
```

### Mainnet
```tsx
import { MAINNET_CONFIG } from '@soroban-react-core/library';

<SorobanProvider network={MAINNET_CONFIG} />
```

### Custom Network
```tsx
<SorobanProvider
  network={{
    name: 'custom',
    rpcUrl: 'https://custom-rpc.example.com/',
    networkPassphrase: 'Custom Network ; 2024',
    horizonUrl: 'https://custom-horizon.example.com',
  }}
/>
```

## 🛡️ Error Handling

The library provides comprehensive error handling with human-readable messages:

```tsx
import { useWallet, useTransaction } from '@soroban-react-core/library';

export function MyComponent() {
  const { error: walletError } = useWallet();
  const { error: txError } = useTransaction();

  if (walletError) {
    return <div>Wallet Error: {walletError}</div>;
  }

  if (txError) {
    return <div>Transaction Error: {txError}</div>;
  }

  return <div>Ready</div>;
}
```

### Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| `Freighter wallet not detected` | Extension not installed | Install Freighter browser extension |
| `Wallet not connected` | User not connected | Call `connect()` first |
| `Transaction simulation failed` | Invalid contract arguments | Verify contract ABI and arguments |
| `Insufficient balance` | Low account balance | Fund account with more XLM |
| `Transaction expired` | Took too long to sign | Try again, network may be slow |

## 🧪 Type Safety

Full TypeScript support with strict type checking:

```tsx
import type {
  WalletConnectionInfo,
  ContractBinding,
  TransactionResult,
  NetworkConfig,
} from '@soroban-react-core/library';

// All properties are strongly typed
const wallet: WalletConnectionInfo = {
  address: 'GBAJ...',
  status: 'connected',
  isConnected: true,
  // ... other properties
};
```

## 📱 Browser Support

- Chrome/Edge >= 90
- Firefox >= 88
- Safari >= 14

Requires Freighter wallet extension for signing operations.

## 🔐 Security Best Practices

1. **Never commit secrets**: Use `.env.local` for sensitive keys
2. **Validate contracts**: Always verify contract IDs before submitting transactions
3. **Use environment variables**: Store contract IDs in environment configuration
4. **Handle errors gracefully**: Provide user-friendly error messages
5. **Verify signatures**: Always confirm signatures in the wallet before approval

## 📚 Examples

See the `apps/demo-app` directory for a complete working example:

```bash
npm run dev --workspace=demo-app
```

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests if applicable
5. Commit with clear messages (`git commit -m 'Add amazing feature'`)
6. Push to your branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📋 Development

### Build
```bash
npm run build
```

### Test
```bash
npm run test
```

### Lint
```bash
npm run lint
```

### Type Check
```bash
npm run type-check
```

### Build Contract
```bash
npm run contracts:build
```

### Test Contract
```bash
npm run contracts:test
```

## 📄 License

Apache License 2.0 - see [LICENSE](./LICENSE) file for details

## 📞 Support

- **Documentation**: [GitHub Repository](https://github.com/stellar/soroban-react-core)
- **Issues**: [GitHub Issues](https://github.com/stellar/soroban-react-core/issues)
- **Discussions**: [GitHub Discussions](https://github.com/stellar/soroban-react-core/discussions)
- **Stellar Docs**: [developers.stellar.org](https://developers.stellar.org)
- **Soroban Guide**: [Soroban Documentation](https://developers.stellar.org/soroban)

## 🎯 Roadmap

### v1.0 (Current)
- ✅ Core wallet integration
- ✅ Contract interaction hooks
- ✅ Transaction lifecycle management
- ✅ TypeScript support
- ✅ Demo application

### v1.1 (Planned)
- 🔜 xBull wallet support
- 🔜 Hana wallet support
- 🔜 Contract event monitoring
- 🔜 Enhanced fee estimation

### v2.0 (Planned)
- 🔜 GraphQL subscriptions
- 🔜 Real-time contract state updates
- 🔜 Multi-chain support
- 🔜 Advanced analytics

## 🙏 Acknowledgments

Built for the Stellar community by developers, for developers. Part of the broader Stellar ecosystem infrastructure initiative to make building on Stellar accessible to everyone.

## 🌟 Star History

If you find this library useful, please consider giving it a star on GitHub!

---

**Made with ❤️ for the Stellar Ecosystem**

# @soroban-react-core/library

Production-ready React Hook and Component Library for Stellar Soroban dApps.

## Overview

`soroban-react-core` provides a comprehensive, strongly-typed React library designed to dramatically reduce friction when building decentralized applications (dApps) on Stellar using Soroban smart contracts. It abstracts away XDR serialization, wallet connection complexity, and transaction lifecycle management.

## Features

- **🔐 Wallet Abstraction**: Seamless integration with Freighter and other Stellar wallets
- **📦 XDR Serialization**: Type-safe contract argument handling and response parsing
- **⚡ Transaction Management**: Full lifecycle support (simulation, signing, submission, polling)
- **🪝 React Hooks**: Clean, reactive interface via `useWallet`, `useContract`, `useTransaction`
- **🌐 Network Flexibility**: Support for Testnet, Mainnet, and custom networks
- **🛡️ Type Safety**: Full TypeScript support with strict type checking
- **📊 Error Handling**: Human-readable error messages from Soroban RPC

## Installation

### Prerequisites

- Node.js >= 18.0.0
- React >= 18.0.0

### Via npm

```bash
npm install @soroban-react-core/library @stellar/stellar-sdk
```

### Via yarn

```bash
yarn add @soroban-react-core/library @stellar/stellar-sdk
```

### Via pnpm

```bash
pnpm add @soroban-react-core/library @stellar/stellar-sdk
```

## Quick Start

### 1. Wrap Your App with SorobanProvider

```tsx
import { SorobanProvider, TESTNET_CONFIG } from '@soroban-react-core/library';
import { App } from './App';

export default function Root() {
  return (
    <SorobanProvider network={TESTNET_CONFIG} autoConnectWallet={true}>
      <App />
    </SorobanProvider>
  );
}
```

### 2. Connect a Wallet

```tsx
import { useWallet } from '@soroban-react-core/library';

export function WalletConnect() {
  const { isConnected, address, connect, disconnect, error } = useWallet();

  return (
    <div>
      {isConnected ? (
        <>
          <p>Connected: {address.slice(0, 8)}...</p>
          <button onClick={() => disconnect()}>Disconnect</button>
        </>
      ) : (
        <>
          <button onClick={() => connect('freighter')}>Connect Wallet</button>
          {error && <p style={{ color: 'red' }}>{error}</p>}
        </>
      )}
    </div>
  );
}
```

### 3. Interact with a Contract

```tsx
import { useContract, useTransaction } from '@soroban-react-core/library';
import { useState } from 'react';

const COUNTER_CONTRACT_ID = 'CBQHD3V2H2U5U7YVREUEWSMB6VQ3FZQC43MKRQZYGM74VFDJR3ZTVVJY';

// ABI definition for the counter contract
const counterAbi = {
  get: { type: 'read' as const, params: [] },
  increment: { type: 'write' as const, params: [] },
  add: { type: 'write' as const, params: ['i32'] },
};

export function CounterComponent() {
  const contract = useContract(COUNTER_CONTRACT_ID, counterAbi);
  const { submit, loading, error } = useTransaction();
  const [counter, setCounter] = useState<number | null>(null);

  const handleIncrement = async () => {
    try {
      const result = await (contract.increment as any)([]);
      console.log('Transaction hash:', result.hash);
      setCounter((prev) => (prev !== null ? prev + 1 : 1));
    } catch (err) {
      console.error('Increment failed:', err);
    }
  };

  const handleAdd = async (amount: number) => {
    try {
      const result = await (contract.add as any)([amount]);
      console.log('Transaction hash:', result.hash);
      setCounter((prev) => (prev !== null ? prev + amount : amount));
    } catch (err) {
      console.error('Add failed:', err);
    }
  };

  return (
    <div>
      <h2>Counter: {counter ?? 'Loading...'}</h2>
      <button onClick={handleIncrement} disabled={loading}>
        {loading ? 'Processing...' : 'Increment'}
      </button>
      <button onClick={() => handleAdd(5)} disabled={loading}>
        Add 5
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
```

## Core Hooks

### `useSoroban()`

Access the global Soroban context (network, wallet, connection methods).

```tsx
const { network, wallet, connectWallet, disconnectWallet, switchNetwork } = useSoroban();
```

**Properties:**
- `network: NetworkConfig` - Current network configuration
- `wallet: WalletConnectionInfo` - Connected wallet state
- `connectWallet(type: WalletType)` - Connect to a wallet
- `disconnectWallet()` - Disconnect wallet
- `switchNetwork(config: NetworkConfig)` - Switch to a different network

### `useWallet()`

Manage wallet connection and authentication.

```tsx
const { address, isConnected, isConnecting, connect, disconnect, signMessage } = useWallet();
```

**Properties:**
- `address: string` - Connected wallet address
- `isConnected: boolean` - Connection status
- `isConnecting: boolean` - Currently connecting
- `isReady: boolean` - Wallet extension available
- `error: string | null` - Connection error
- `walletType: WalletType | null` - Connected wallet type

**Methods:**
- `connect(type?: WalletType): Promise<void>` - Connect to wallet
- `disconnect(): void` - Disconnect wallet
- `signMessage(message: string): Promise<string>` - Sign a message

### `useContract(contractId, abi)`

Interact with a Soroban smart contract.

```tsx
const contract = useContract(contractId, {
  getValue: { type: 'read', params: [] },
  setValue: { type: 'write', params: ['string'] },
});

// Call contract methods
const result = await contract.setValue(['newValue']);
```

**Parameters:**
- `contractId: string` - Contract ID on the network
- `abi: Record<string, { type: 'read' | 'write'; params: string[] }>` - Contract ABI

**Returns:**
- Contract binding object with callable methods

### `useContractRead(contractId, method, args, enabled)`

Read contract state without signing transactions.

```tsx
const { data, loading, error, refetch } = useContractRead(
  contractId,
  'get',
  [],
  true
);
```

**Parameters:**
- `contractId: string` - Contract ID
- `method: string` - Method name
- `args: ContractArg[]` - Method arguments
- `enabled: boolean` - Auto-fetch on mount

**Returns:**
- `data: T | null` - Contract state
- `loading: boolean` - Fetching status
- `error: string | null` - Error message
- `refetch(): Promise<void>` - Manually refetch

### `useTransaction()`

Manage transaction lifecycle (simulation, signing, submission, polling).

```tsx
const { submit, loading, simulating, signing, submitting, polling, error, result } =
  useTransaction();

const result = await submit(tx, { maxRetries: 30, pollIntervalMs: 500 });
```

**Properties:**
- `loading: boolean` - Any operation in progress
- `simulating: boolean` - Simulating transaction
- `signing: boolean` - Awaiting wallet signature
- `submitting: boolean` - Submitting to network
- `polling: boolean` - Waiting for confirmation
- `error: string | null` - Error message
- `result: TransactionResult | null` - Completed transaction

**Methods:**
- `submit(tx: Transaction, options?: TransactionSubmitOptions): Promise<TransactionResult>`
- `reset(): void` - Reset state

### `useTransactionSimulation()`

Simulate transactions without submission to estimate fees.

```tsx
const { simulate, minFee, events, error, loading } = useTransactionSimulation();

const success = await simulate(tx);
if (success) {
  console.log('Estimated fee:', minFee);
}
```

## Utility Functions

### `toContractArg(value: ContractArg): xdr.ScVal`

Convert native JavaScript values to Soroban contract arguments.

```tsx
import { toContractArg } from '@soroban-react-core/library';

const stringArg = toContractArg('hello');
const numberArg = toContractArg(42);
const boolArg = toContractArg(true);
```

### `fromContractValue(scval: xdr.ScVal): unknown`

Parse Soroban contract return values to native JavaScript.

```tsx
import { fromContractValue } from '@soroban-react-core/library';

const value = fromContractValue(contractResult);
console.log(value);
```

### `parseRpcError(errorData?: string): string`

Convert Soroban RPC errors to human-readable messages.

```tsx
import { parseRpcError } from '@soroban-react-core/library';

try {
  await contract.someMethod([]);
} catch (error) {
  const readableError = parseRpcError(error.message);
  console.error(readableError);
}
```

### `SorobanRpcClient`

Low-level RPC client for direct Soroban RPC interactions.

```tsx
import { SorobanRpcClient } from '@soroban-react-core/library';

const client = new SorobanRpcClient('https://soroban-testnet.stellar.org/');

const result = await client.simulateTransaction(tx);
const hash = await client.sendTransaction(tx);
const status = await client.getTransaction(hash);
```

## Configuration

### Provider Configuration

```tsx
interface SorobanProviderConfig {
  network: NetworkConfig;
  autoConnectWallet?: boolean;
  defaultWalletType?: WalletType;
}
```

### Network Configuration

```tsx
interface NetworkConfig {
  name: SorobanNetwork;
  rpcUrl: string;
  networkPassphrase: string;
  horizonUrl: string;
}
```

### Built-in Networks

```tsx
import { TESTNET_CONFIG, MAINNET_CONFIG } from '@soroban-react-core/library';

// Use Testnet
<SorobanProvider network={TESTNET_CONFIG} />;

// Use Mainnet
<SorobanProvider network={MAINNET_CONFIG} />;

// Custom network
<SorobanProvider
  network={{
    name: 'custom',
    rpcUrl: 'https://custom-rpc.example.com/',
    networkPassphrase: 'Custom Network ; 2024',
    horizonUrl: 'https://custom-horizon.example.com',
  }}
/>;
```

## Error Handling

All hooks and utilities include comprehensive error handling:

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
| --- | --- | --- |
| `Freighter wallet not detected` | Extension not installed | Install Freighter browser extension |
| `Wallet not connected` | User not connected | Call `connect()` first |
| `Transaction simulation failed` | Invalid contract arguments | Verify contract ABI and arguments |
| `Insufficient balance to cover fees` | Low account balance | Fund account with more XLM |
| `Transaction expired` | Took too long to sign | Try again, network may be slow |

## Advanced Usage

### Multi-Network Support

```tsx
import { useSoroban, TESTNET_CONFIG, MAINNET_CONFIG } from '@soroban-react-core/library';

export function NetworkSwitcher() {
  const { network, switchNetwork } = useSoroban();

  return (
    <div>
      <p>Current: {network.name}</p>
      <button onClick={() => switchNetwork(TESTNET_CONFIG)}>Switch to Testnet</button>
      <button onClick={() => switchNetwork(MAINNET_CONFIG)}>Switch to Mainnet</button>
    </div>
  );
}
```

### Transaction Fee Estimation

```tsx
import { useTransactionSimulation } from '@soroban-react-core/library';

export function FeeEstimator({ tx }) {
  const { simulate, minFee, loading } = useTransactionSimulation();

  const estimateFee = async () => {
    await simulate(tx);
  };

  return (
    <div>
      <button onClick={estimateFee} disabled={loading}>
        Estimate Fee
      </button>
      {minFee && <p>Estimated Fee: {minFee} stroops</p>}
    </div>
  );
}
```

### Contract Event Monitoring

```tsx
import { useTransactionSimulation } from '@soroban-react-core/library';

export function EventMonitor({ tx }) {
  const { simulate, events } = useTransactionSimulation();

  return (
    <div>
      <button onClick={() => simulate(tx)}>Simulate</button>
      {events.length > 0 && (
        <ul>
          {events.map((event, i) => (
            <li key={i}>
              {event.type} at ledger {event.ledger}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

## TypeScript Support

Full TypeScript support with strict type checking:

```tsx
import {
  WalletConnectionInfo,
  ContractBinding,
  TransactionResult,
  NetworkConfig,
} from '@soroban-react-core/library';

// Strongly typed
const wallet: WalletConnectionInfo = {
  address: 'GBAJ...',
  status: 'connected',
  error: null,
  walletType: 'freighter',
  isConnecting: false,
  isConnected: true,
};

const result: TransactionResult = {
  hash: 'abc123',
  status: 'success',
  ledger: 12345,
  error: null,
};
```

## Browser Support

- Chrome/Edge >= 90
- Firefox >= 88
- Safari >= 14

Requires the Freighter wallet extension for signing operations.

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Apache License 2.0 - see LICENSE file for details

## Support

- **Documentation**: https://github.com/stellar/soroban-react-core
- **Issues**: https://github.com/stellar/soroban-react-core/issues
- **Discussions**: https://github.com/stellar/soroban-react-core/discussions
- **Stellar Docs**: https://developers.stellar.org

## Acknowledgments

Built for the Stellar community by developers, for developers. Part of the broader Stellar ecosystem infrastructure initiative.

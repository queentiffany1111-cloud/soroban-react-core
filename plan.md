# Soroban React Core - Development Plan

## Project Overview

Soroban React Core is a monorepo containing:
- **Core Package** (`packages/soroban-react-core`): React hooks and utilities for Soroban smart contract interaction
- **Demo App** (`apps/demo-app`): Next.js application demonstrating the core library
- **Smart Contracts** (`contracts/example_counter`): Example Rust-based Soroban contract

## Current Structure

### Packages
- `soroban-react-core`: Main library with contexts, hooks, and utilities
  - Contexts: SorobanProvider
  - Hooks: useWallet, useContract, useTransaction
  - Utils: RPC helpers, XDR utilities
  - Types: Shared type definitions

### Apps
- `demo-app`: Next.js frontend showcasing library functionality
  - Components: WalletConnectButton, NetworkSwitcher, CounterDashboard

### Contracts
- `example_counter`: Simple Soroban counter contract in Rust

## Tech Stack

- **Frontend**: React, Next.js, TypeScript
- **Smart Contracts**: Rust (Soroban)
- **Build**: Turbo (monorepo)
- **Styling**: CSS Modules
- **Package Management**: npm workspaces

## Next Steps

1. **Development Setup**: Install dependencies and configure environment
2. **Contract Deployment**: Build and deploy example_counter contract
3. **Integration Testing**: Test wallet connection and contract interaction flows
4. **Documentation**: Enhance API documentation and usage examples
5. **Performance**: Optimize RPC calls and transaction handling

## Key Files

- `turbo.json`: Monorepo configuration
- `package.json`: Root workspace definition
- `.env.example`: Environment variables template
- `CONTRIBUTING.md`: Contribution guidelines

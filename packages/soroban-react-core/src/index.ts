// Contexts
export { SorobanProvider, useSoroban, TESTNET_CONFIG, MAINNET_CONFIG } from './contexts/index.js';

// Hooks
export { useWallet } from './hooks/useWallet.js';
export { useContract, useContractRead } from './hooks/useContract.js';
export { useTransaction, useTransactionSimulation } from './hooks/useTransaction.js';

// Types
export type {
  WalletType,
  WalletStatus,
  WalletConnectionInfo,
  SorobanNetwork,
  NetworkConfig,
  SimulationResult,
  TransactionResult,
  ContractArg,
  ContractInvocationParams,
  ContractReadResult,
  ContractWriteState,
  ContractWriteFn,
  ContractBinding,
  ContractInstance,
  EnvelopeType,
  SorobanProviderConfig,
  SorobanContextValue,
  TransactionSubmitOptions,
  FreighterWalletAPI,
  RpcErrorResponse,
  ResourceEstimate,
  SorobanTransactionEnvelope,
} from './types/index.js';

// Utils
export {
  toContractArg,
  fromContractValue,
  parseRpcError,
  txToXdr,
  xdrToTx,
  addFee,
  getMinimumFee,
} from './utils/xdr.js';

export { SorobanRpcClient, pollTransactionStatus } from './utils/rpc.js';

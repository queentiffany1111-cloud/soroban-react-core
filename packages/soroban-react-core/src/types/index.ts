import { Address, FeeBumpTransaction, Transaction } from '@stellar/stellar-sdk';

/**
 * Supported wallet types
 */
export type WalletType = 'freighter' | 'xbull' | 'hana';

/**
 * Wallet connection status
 */
export type WalletStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

/**
 * Wallet connection context
 */
export interface WalletConnectionInfo {
  address: string;
  status: WalletStatus;
  error: string | null;
  walletType: WalletType | null;
  isConnecting: boolean;
  isConnected: boolean;
}

/**
 * Soroban RPC network
 */
export type SorobanNetwork = 'testnet' | 'mainnet' | 'custom';

/**
 * Network configuration
 */
export interface NetworkConfig {
  name: SorobanNetwork;
  rpcUrl: string;
  networkPassphrase: string;
  horizonUrl: string;
}

/**
 * Transaction simulation result
 */
export interface SimulationResult {
  transactionData: string;
  minFee: string;
  error: string | null;
  events: Array<{
    type: string;
    ledger: number;
    txIndex: number;
    opIndex: number;
    data: Record<string, unknown>;
  }>;
}

/**
 * Transaction submission result
 */
export interface TransactionResult {
  hash: string;
  status: 'pending' | 'success' | 'failed';
  ledger: number | null;
  error: string | null;
}

/**
 * Contract method argument
 */
export type ContractArg = string | number | boolean | Record<string, unknown> | null;

/**
 * Contract invocation parameters
 */
export interface ContractInvocationParams {
  method: string;
  args: ContractArg[];
  fee?: string;
  memo?: string;
}

/**
 * Contract read result
 */
export interface ContractReadResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Contract write state
 */
export interface ContractWriteState {
  loading: boolean;
  simulating: boolean;
  signing: boolean;
  submitting: boolean;
  error: string | null;
  result: TransactionResult | null;
}

/**
 * Contract write function signature
 */
export type ContractWriteFn = (
  args: ContractArg[],
  options?: { fee?: string; memo?: string }
) => Promise<TransactionResult>;

/**
 * Contract binding - maps contract methods to callable functions
 */
export interface ContractBinding {
  [key: string]: ContractWriteFn | ((args: ContractArg[]) => Promise<unknown>);
}

/**
 * Contract instance
 */
export interface ContractInstance {
  id: string;
  binding: ContractBinding;
}

/**
 * XDR envelope transaction
 */
export type EnvelopeType = Transaction | FeeBumpTransaction;

/**
 * Soroban provider configuration
 */
export interface SorobanProviderConfig {
  network: NetworkConfig;
  autoConnectWallet?: boolean;
  defaultWalletType?: WalletType;
}

/**
 * Soroban context value
 */
export interface SorobanContextValue {
  network: NetworkConfig;
  wallet: WalletConnectionInfo;
  connectWallet: (walletType: WalletType) => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: (network: NetworkConfig) => void;
}

/**
 * Transaction submission options
 */
export interface TransactionSubmitOptions {
  fee?: string;
  memo?: string;
  pollIntervalMs?: number;
  maxRetries?: number;
}

/**
 * Freighter wallet capabilities
 */
export interface FreighterWalletAPI {
  signTransaction(xdr: string, opts?: { network: string; fronteers?: number }): Promise<string>;
  getPublicKey(): Promise<string>;
  isConnected(): Promise<boolean>;
  getNetwork(): Promise<{ networkPassphrase: string; horizonUrl: string }>;
  signAuthEntry(xdr: string): Promise<string>;
  submitTransaction(xdr: string): Promise<{ hash: string; ledger: number }>;
}

/**
 * Error response from Soroban RPC
 */
export interface RpcErrorResponse {
  jsonrpc: string;
  id: string | number;
  error: {
    code: number;
    message: string;
    data?: string;
  };
}

/**
 * Resource estimation from Soroban RPC
 */
export interface ResourceEstimate {
  cpuInsns: string;
  memBytes: string;
  ledgerReadBytes: string;
  ledgerWriteBytes: string;
  extendedMetaDataSizeBytes: string;
}

/**
 * Soroban transaction envelope
 */
export interface SorobanTransactionEnvelope {
  tx: Transaction;
  hash: string;
}

import { Transaction } from '@stellar/stellar-sdk';
import { SimulationResult, TransactionResult, RpcErrorResponse } from '../types/index.js';
import { parseRpcError } from './xdr.js';

/**
 * Soroban RPC client for transaction simulation and submission
 */
export class SorobanRpcClient {
  private rpcUrl: string;

  constructor(rpcUrl: string) {
    this.rpcUrl = rpcUrl.endsWith('/') ? rpcUrl : `${rpcUrl}/`;
  }

  /**
   * Make a JSON-RPC call to Soroban RPC endpoint
   *
   * @param method The RPC method name
   * @param params The method parameters
   * @returns The RPC response
   */
  private async call<T>(method: string, params: unknown[]): Promise<T> {
    const payload = {
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params,
    };

    const response = await fetch(this.rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = (await response.json()) as RpcErrorResponse | { result: T };

    if ('error' in data) {
      const errorMsg = parseRpcError(data.error.data);
      throw new Error(errorMsg);
    }

    if ('result' in data) {
      return data.result;
    }

    throw new Error('Invalid RPC response format');
  }

  /**
   * Simulate a transaction on the network
   *
   * @param tx The transaction to simulate
   * @returns Simulation result
   *
   * @example
   * ```ts
   * const result = await client.simulateTransaction(tx);
   * console.log(result.minFee);
   * ```
   */
  async simulateTransaction(tx: Transaction): Promise<SimulationResult> {
    try {
      const xdr = tx.toEnvelope().toXDR('base64');
      const response = await this.call<{
        transactionData: string;
        minFee: string;
        events?: Array<{
          type: string;
          ledger: number;
          txIndex: number;
          opIndex: number;
          data: Record<string, unknown>;
        }>;
      }>('simulateTransaction', [xdr]);

      return {
        transactionData: response.transactionData,
        minFee: response.minFee,
        error: null,
        events: response.events || [],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Simulation failed';
      return {
        transactionData: '',
        minFee: '',
        error: errorMessage,
        events: [],
      };
    }
  }

  /**
   * Send a transaction to the network
   *
   * @param tx The transaction to submit
   * @returns Transaction hash
   *
   * @example
   * ```ts
   * const hash = await client.sendTransaction(tx);
   * ```
   */
  async sendTransaction(tx: Transaction): Promise<string> {
    const xdr = tx.toEnvelope().toXDR('base64');
    const response = await this.call<{
      hash: string;
      ledger: number;
      status: string;
    }>('sendTransaction', [xdr]);

    return response.hash;
  }

  /**
   * Get transaction status
   *
   * @param hash The transaction hash
   * @returns Transaction result
   *
   * @example
   * ```ts
   * const result = await client.getTransaction(hash);
   * ```
   */
  async getTransaction(hash: string): Promise<TransactionResult> {
    try {
      const response = await this.call<{
        status: string;
        ledger?: number;
        resultXdr?: string;
        error?: string;
      }>('getTransaction', [hash]);

      if (response.status === 'SUCCESS') {
        return {
          hash,
          status: 'success',
          ledger: response.ledger || null,
          error: null,
        };
      }

      if (response.status === 'FAILED') {
        return {
          hash,
          status: 'failed',
          ledger: response.ledger || null,
          error: response.error || 'Transaction failed',
        };
      }

      return {
        hash,
        status: 'pending',
        ledger: null,
        error: null,
      };
    } catch (error) {
      return {
        hash,
        status: 'pending',
        ledger: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get current Ledger sequence
   *
   * @returns Current ledger number
   *
   * @example
   * ```ts
   * const ledger = await client.getCurrentLedger();
   * ```
   */
  async getCurrentLedger(): Promise<number> {
    const response = await this.call<{ sequence: number }>('getLedger', []);
    return response.sequence;
  }

  /**
   * Get network info
   *
   * @returns Network information
   *
   * @example
   * ```ts
   * const info = await client.getNetwork();
   * ```
   */
  async getNetwork(): Promise<{
    passphrase: string;
    version: number;
    protocolVersion: number;
    baseReserve: number;
    baseFee: number;
  }> {
    return this.call<{
      passphrase: string;
      version: number;
      protocolVersion: number;
      baseReserve: number;
      baseFee: number;
    }>('getNetwork', []);
  }

  /**
   * Get latest ledger info
   *
   * @returns Ledger information
   *
   * @example
   * ```ts
   * const ledger = await client.getLatestLedger();
   * ```
   */
  async getLatestLedger(): Promise<{
    id: string;
    sequence: number;
    protocolVersion: number;
    closeTime: number;
  }> {
    return this.call<{
      id: string;
      sequence: number;
      protocolVersion: number;
      closeTime: number;
    }>('getLatestLedger', []);
  }
}

/**
 * Poll for transaction status with exponential backoff
 *
 * @param client The RPC client
 * @param hash The transaction hash
 * @param maxRetries Maximum number of retries
 * @param initialDelayMs Initial delay in milliseconds
 * @returns Transaction result
 *
 * @example
 * ```ts
 * const result = await pollTransactionStatus(client, hash, 30, 500);
 * ```
 */
export async function pollTransactionStatus(
  client: SorobanRpcClient,
  hash: string,
  maxRetries: number = 30,
  initialDelayMs: number = 500
): Promise<TransactionResult> {
  let retries = 0;
  let delayMs = initialDelayMs;

  while (retries < maxRetries) {
    const result = await client.getTransaction(hash);

    if (result.status !== 'pending') {
      return result;
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));

    delayMs = Math.min(delayMs * 1.5, 5000); // Cap at 5 seconds
    retries += 1;
  }

  return {
    hash,
    status: 'pending',
    ledger: null,
    error: 'Transaction polling timeout after 30 attempts',
  };
}

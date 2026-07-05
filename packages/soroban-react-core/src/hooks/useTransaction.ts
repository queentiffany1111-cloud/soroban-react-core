import { useState, useCallback } from 'react';
import { Transaction } from '@stellar/stellar-sdk';
import { useSoroban } from '../contexts/index.js';
import { TransactionResult, ContractArg, TransactionSubmitOptions } from '../types/index.js';
import { toContractArg, txToXdr, parseRpcError } from '../utils/xdr.js';
import { SorobanRpcClient, pollTransactionStatus } from '../utils/rpc.js';

export interface UseTransactionState {
  loading: boolean;
  simulating: boolean;
  signing: boolean;
  submitting: boolean;
  polling: boolean;
  error: string | null;
  result: TransactionResult | null;
}

const initialState: UseTransactionState = {
  loading: false,
  simulating: false,
  signing: false,
  submitting: false,
  polling: false,
  error: null,
  result: null,
};

/**
 * Hook for managing Soroban transaction lifecycle
 *
 * Handles simulation, fee estimation, signing, and submission
 *
 * @returns Transaction state and submission function
 *
 * @example
 * ```tsx
 * const { submit, loading, error, result } = useTransaction();
 *
 * const handleSubmit = async () => {
 *   const result = await submit(transaction);
 *   console.log('Tx hash:', result.hash);
 * };
 * ```
 */
export const useTransaction = () => {
  const [state, setState] = useState<UseTransactionState>(initialState);
  const { network, wallet } = useSoroban();

  /**
   * Submit a transaction through the full lifecycle
   */
  const submit = useCallback(
    async (tx: Transaction, options?: TransactionSubmitOptions): Promise<TransactionResult> => {
      if (!wallet.isConnected || !wallet.address) {
        const error = 'Wallet not connected';
        setState((prev) => ({ ...prev, error }));
        throw new Error(error);
      }

      setState({
        loading: true,
        simulating: true,
        signing: false,
        submitting: false,
        polling: false,
        error: null,
        result: null,
      });

      try {
        const rpcClient = new SorobanRpcClient(network.rpcUrl);

        // Step 1: Simulate transaction
        setState((prev) => ({ ...prev, simulating: true }));
        const simulation = await rpcClient.simulateTransaction(tx);

        if (simulation.error) {
          throw new Error(`Simulation failed: ${simulation.error}`);
        }

        // Step 2: Sign transaction with wallet
        setState((prev) => ({ ...prev, simulating: false, signing: true }));

        if (!window?.freighterApi) {
          throw new Error('Freighter wallet not available');
        }

        const signedXdr = await window.freighterApi.signTransaction(txToXdr(tx), {
          network: network.networkPassphrase,
        });

        const signedTx = new Transaction(signedXdr, network.networkPassphrase);

        // Step 3: Submit transaction
        setState((prev) => ({ ...prev, signing: false, submitting: true }));
        const txHash = await rpcClient.sendTransaction(signedTx);

        // Step 4: Poll for completion
        setState((prev) => ({ ...prev, submitting: false, polling: true }));
        const result = await pollTransactionStatus(
          rpcClient,
          txHash,
          options?.maxRetries || 30,
          options?.pollIntervalMs || 500
        );

        setState({
          loading: false,
          simulating: false,
          signing: false,
          submitting: false,
          polling: false,
          error: result.error,
          result,
        });

        if (result.error) {
          throw new Error(result.error);
        }

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        setState({
          loading: false,
          simulating: false,
          signing: false,
          submitting: false,
          polling: false,
          error: errorMessage,
          result: null,
        });
        throw error;
      }
    },
    [network, wallet.isConnected, wallet.address]
  );

  /**
   * Reset transaction state
   */
  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    submit,
    reset,
  };
};

/**
 * Hook for manual transaction simulation without submission
 *
 * Useful for estimating fees and validating contract calls before signing
 *
 * @returns Simulation state and function
 *
 * @example
 * ```tsx
 * const { simulate, minFee, events, error } = useTransactionSimulation();
 *
 * const result = await simulate(tx);
 * ```
 */
export const useTransactionSimulation = () => {
  const [minFee, setMinFee] = useState<string>('');
  const [events, setEvents] = useState<
    Array<{
      type: string;
      ledger: number;
      txIndex: number;
      opIndex: number;
      data: Record<string, unknown>;
    }>
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const { network } = useSoroban();

  /**
   * Simulate a transaction
   */
  const simulate = useCallback(
    async (tx: Transaction): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        const rpcClient = new SorobanRpcClient(network.rpcUrl);
        const result = await rpcClient.simulateTransaction(tx);

        if (result.error) {
          setError(result.error);
          return false;
        }

        setMinFee(result.minFee);
        setEvents(result.events);
        return true;
      } catch (err) {
        const errorMessage = parseRpcError(
          err instanceof Error ? err.message : 'Simulation failed'
        );
        setError(errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [network]
  );

  return {
    simulate,
    minFee,
    events,
    error,
    loading,
  };
};

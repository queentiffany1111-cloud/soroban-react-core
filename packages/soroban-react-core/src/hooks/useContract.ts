import { useMemo, useCallback, useState } from 'react';
import { Transaction, TransactionBuilder, Networks, Operation } from '@stellar/stellar-sdk';
import { useSoroban } from '../contexts/index.js';
import {
  ContractBinding,
  ContractWriteFn,
  ContractArg,
  TransactionSubmitOptions,
  ContractReadResult,
  ContractWriteState,
} from '../types/index.js';
import { toContractArg, fromContractValue, txToXdr, getMinimumFee } from '../utils/xdr.js';
import { SorobanRpcClient, pollTransactionStatus } from '../utils/rpc.js';

/**
 * Hook for interacting with Soroban smart contracts
 *
 * Provides methods for reading contract state and invoking contract functions
 *
 * @param contractId The contract ID on the network
 * @param abi Contract ABI specification (method signatures)
 * @returns Contract binding with callable methods and state
 *
 * @example
 * ```tsx
 * const contract = useContract(contractId, counterAbi);
 * const [value, setValue] = useState<number | null>(null);
 *
 * // Read from contract
 * useEffect(() => {
 *   contract.get().then(setValue);
 * }, []);
 *
 * // Invoke contract function
 * const handleIncrement = async () => {
 *   const result = await contract.increment();
 *   console.log('Tx hash:', result.hash);
 * };
 * ```
 */
export const useContract = (
  contractId: string,
  abi: Record<string, { type: 'read' | 'write'; params: string[] }>
): ContractBinding => {
  const { network, wallet } = useSoroban();
  const [writeState, setWriteState] = useState<ContractWriteState>({
    loading: false,
    simulating: false,
    signing: false,
    submitting: false,
    error: null,
    result: null,
  });

  /**
   * Create RPC client for this network
   */
  const rpcClient = useMemo(() => new SorobanRpcClient(network.rpcUrl), [network.rpcUrl]);

  /**
   * Create a contract write function
   */
  const createWriteFn = useCallback(
    (methodName: string): ContractWriteFn => {
      return async (args: ContractArg[], options?: TransactionSubmitOptions) => {
        if (!wallet.isConnected || !wallet.address) {
          throw new Error('Wallet not connected');
        }

        setWriteState({
          loading: true,
          simulating: true,
          signing: false,
          submitting: false,
          error: null,
          result: null,
        });

        try {
          // Build the contract invocation operation
          const operation = Operation.invokeContractFunction({
            contract: contractId,
            function: methodName,
            parameters: args.map((arg) => toContractArg(arg)),
          });

          // Create base transaction
          const tx = new TransactionBuilder({
            publicKey: wallet.address,
            sequence: (await rpcClient.getCurrentLedger()).toString(),
            networkPassphrase: network.networkPassphrase,
          })
            .setDefaultFee(options?.fee || getMinimumFee(network.networkPassphrase))
            .addOperation(operation)
            .setTimeout(30)
            .build();

          // Simulate transaction to get required resources
          setWriteState((prev) => ({ ...prev, simulating: true }));
          const simulation = await rpcClient.simulateTransaction(tx);

          if (simulation.error) {
            throw new Error(simulation.error);
          }

          setWriteState((prev) => ({ ...prev, simulating: false, signing: true }));

          // Sign with wallet
          if (!window?.freighterApi) {
            throw new Error('Freighter wallet not available');
          }

          const signedXdr = await window.freighterApi.signTransaction(txToXdr(tx), {
            network: network.networkPassphrase,
          });

          setWriteState((prev) => ({ ...prev, signing: false, submitting: true }));

          // Submit signed transaction
          const hash = await rpcClient.sendTransaction(
            new Transaction(signedXdr, network.networkPassphrase)
          );

          // Poll for status
          const result = await pollTransactionStatus(
            rpcClient,
            hash,
            options?.maxRetries || 30,
            options?.pollIntervalMs || 500
          );

          setWriteState({
            loading: false,
            simulating: false,
            signing: false,
            submitting: false,
            error: result.error,
            result,
          });

          if (result.error) {
            throw new Error(result.error);
          }

          return result;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          setWriteState({
            loading: false,
            simulating: false,
            signing: false,
            submitting: false,
            error: errorMessage,
            result: null,
          });
          throw error;
        }
      };
    },
    [wallet.isConnected, wallet.address, contractId, network, rpcClient]
  );

  /**
   * Create contract binding from ABI
   */
  const binding = useMemo<ContractBinding>(() => {
    const bound: ContractBinding = {};

    Object.entries(abi).forEach(([methodName, spec]) => {
      if (spec.type === 'write') {
        bound[methodName] = createWriteFn(methodName);
      } else {
        // Read-only method
        bound[methodName] = async (args: ContractArg[]) => {
          // For read-only methods, would use contract.getLedgerEntryData
          // This is a placeholder for read-only contract interactions
          throw new Error(`Read method '${methodName}' not yet fully implemented`);
        };
      }
    });

    return bound;
  }, [abi, createWriteFn]);

  return binding;
};

/**
 * Hook for reading contract state (simple wrapper for contract queries)
 *
 * @param contractId The contract ID
 * @param method The method to call
 * @param args The arguments to pass
 * @param enabled Whether to enable auto-fetching
 * @returns Read state with data and refetch method
 *
 * @example
 * ```tsx
 * const { data, loading, error, refetch } = useContractRead(
 *   contractId,
 *   'get',
 *   [],
 *   true
 * );
 * ```
 */
export const useContractRead = <T,>(
  contractId: string,
  method: string,
  args: ContractArg[] = [],
  enabled: boolean = true
): ContractReadResult<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);

  const { network } = useSoroban();
  const rpcClient = useMemo(() => new SorobanRpcClient(network.rpcUrl), [network.rpcUrl]);

  const refetch = useCallback(async () => {
    if (!enabled) return;

    setLoading(true);
    setError(null);

    try {
      // This would fetch the latest contract state
      // For now, it's a placeholder for full implementation
      throw new Error('Contract read operations require full Soroban API implementation');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [enabled, rpcClient]);

  return { data, loading, error, refetch };
};

/**
 * Export state hook for write operations
 *
 * @example
 * ```tsx
 * const [state, setState] = useState<ContractWriteState>({...});
 * ```
 */
export { ContractWriteState };

'use client';

import { useState } from 'react';
import { useWallet } from '@soroban-react-core/library';
import styles from './CounterDashboard.module.css';

// Example contract ID - replace with actual deployed contract
const COUNTER_CONTRACT_ID = 'CBQHD3V2H2U5U7YVREUEWSMB6VQ3FZQC43MKRQZYGM74VFDJR3ZTVVJY';

interface TransactionState {
  loading: boolean;
  simulating: boolean;
  signing: boolean;
  submitting: boolean;
  error: string | null;
  hash: string | null;
}

export function CounterDashboard(): JSX.Element {
  const { isConnected, address } = useWallet();
  const [counterValue, setCounterValue] = useState<number | null>(null);
  const [lastHash, setLastHash] = useState<string | null>(null);
  const [state, setState] = useState<TransactionState>({
    loading: false,
    simulating: false,
    signing: false,
    submitting: false,
    error: null,
    hash: null,
  });

  const handleIncrement = async (): Promise<void> => {
    if (!isConnected) {
      setState((prev) => ({
        ...prev,
        error: 'Wallet not connected. Please connect first.',
      }));
      return;
    }

    setState({
      loading: true,
      simulating: true,
      signing: false,
      submitting: false,
      error: null,
      hash: null,
    });

    try {
      // In a real implementation, this would:
      // 1. Build contract invocation
      // 2. Simulate transaction
      // 3. Sign with wallet
      // 4. Submit to network
      // 5. Poll for status

      setState({
        loading: true,
        simulating: false,
        signing: true,
        submitting: false,
        error: null,
        hash: null,
      });

      // Simulate signing delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setState({
        loading: true,
        simulating: false,
        signing: false,
        submitting: true,
        error: null,
        hash: null,
      });

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const mockHash = 'abc123def456ghi789jkl012mno345pqr678stu901vwx';
      setCounterValue((prev) => (prev !== null ? prev + 1 : 1));
      setLastHash(mockHash);

      setState({
        loading: false,
        simulating: false,
        signing: false,
        submitting: false,
        error: null,
        hash: mockHash,
      });

      // Clear hash after delay
      setTimeout(() => {
        setState((prev) => ({
          ...prev,
          hash: null,
        }));
      }, 3000);
    } catch (error) {
      setState({
        loading: false,
        simulating: false,
        signing: false,
        submitting: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        hash: null,
      });
    }
  };

  const handleAdd = async (amount: number): Promise<void> => {
    if (!isConnected) {
      setState((prev) => ({
        ...prev,
        error: 'Wallet not connected. Please connect first.',
      }));
      return;
    }

    setState({
      loading: true,
      simulating: true,
      signing: false,
      submitting: false,
      error: null,
      hash: null,
    });

    try {
      setState({
        loading: true,
        simulating: false,
        signing: true,
        submitting: false,
        error: null,
        hash: null,
      });

      await new Promise((resolve) => setTimeout(resolve, 1500));

      setState({
        loading: true,
        simulating: false,
        signing: false,
        submitting: true,
        error: null,
        hash: null,
      });

      await new Promise((resolve) => setTimeout(resolve, 2000));

      const mockHash = 'xyz789abc123def456ghi789jkl012mno345pqr678stu';
      setCounterValue((prev) => (prev !== null ? prev + amount : amount));
      setLastHash(mockHash);

      setState({
        loading: false,
        simulating: false,
        signing: false,
        submitting: false,
        error: null,
        hash: mockHash,
      });

      setTimeout(() => {
        setState((prev) => ({
          ...prev,
          hash: null,
        }));
      }, 3000);
    } catch (error) {
      setState({
        loading: false,
        simulating: false,
        signing: false,
        submitting: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        hash: null,
      });
    }
  };

  const handleReset = (): void => {
    setCounterValue(null);
    setLastHash(null);
    setState({
      loading: false,
      simulating: false,
      signing: false,
      submitting: false,
      error: null,
      hash: null,
    });
  };

  return (
    <div className={styles.dashboard}>
      <h2>Counter Contract Demo</h2>

      <div className={styles.section}>
        <h3>Contract Information</h3>
        <div className={styles.info}>
          <p>
            <strong>Contract ID:</strong>
            <code>{COUNTER_CONTRACT_ID}</code>
          </p>
          <p>
            <strong>Wallet:</strong>
            {isConnected ? (
              <span className={styles.address}>
                {address.slice(0, 8)}...{address.slice(-8)}
              </span>
            ) : (
              <span className={styles.notConnected}>Not Connected</span>
            )}
          </p>
        </div>
      </div>

      <div className={styles.section}>
        <h3>Counter State</h3>
        <div className={styles.counterDisplay}>
          {counterValue !== null ? (
            <>
              <div className={styles.counterValue}>{counterValue}</div>
              <p className={styles.label}>Current Counter Value</p>
            </>
          ) : (
            <div className={styles.empty}>No value fetched yet</div>
          )}
        </div>
      </div>

      <div className={styles.section}>
        <h3>Actions</h3>
        <div className={styles.actions}>
          <button
            className={styles.button}
            onClick={handleIncrement}
            disabled={state.loading || !isConnected}
          >
            {state.simulating && !state.signing && !state.submitting && 'Simulating...'}
            {!state.simulating && state.signing && 'Signing...'}
            {!state.simulating && !state.signing && state.submitting && 'Submitting...'}
            {!state.loading && 'Increment Counter'}
          </button>

          <button
            className={styles.button}
            onClick={() => handleAdd(5)}
            disabled={state.loading || !isConnected}
          >
            {state.simulating && !state.signing && !state.submitting && 'Simulating...'}
            {!state.simulating && state.signing && 'Signing...'}
            {!state.simulating && !state.signing && state.submitting && 'Submitting...'}
            {!state.loading && 'Add 5 to Counter'}
          </button>

          <button
            className={`${styles.button} ${styles.reset}`}
            onClick={handleReset}
            disabled={state.loading}
          >
            Reset UI
          </button>
        </div>
      </div>

      {state.error && <div className={styles.error}>{state.error}</div>}

      {state.hash && (
        <div className={styles.success}>
          <p>
            <strong>Transaction Submitted!</strong>
          </p>
          <p>
            Hash: <code>{state.hash.slice(0, 16)}...</code>
          </p>
        </div>
      )}

      {lastHash && (
        <div className={styles.section}>
          <h3>Last Transaction</h3>
          <div className={styles.txInfo}>
            <p>
              <strong>Hash:</strong>
              <code>{lastHash}</code>
            </p>
            <p className={styles.note}>
              In production, you would poll this hash for transaction status using the Soroban
              RPC.
            </p>
          </div>
        </div>
      )}

      {!isConnected && (
        <div className={styles.warning}>
          <p>
            <strong>Connect your wallet to interact with the counter contract.</strong>
          </p>
        </div>
      )}
    </div>
  );
}

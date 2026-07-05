import {
  TransactionBuilder,
  Transaction,
  FeeBumpTransaction,
  BASE_FEE,
  Networks,
  Keypair,
  scVal,
  xdr,
  nativeToScVal,
} from '@stellar/stellar-sdk';
import { ContractArg, EnvelopeType } from '../types/index.js';

/**
 * Convert a native JavaScript value to Soroban contract argument
 *
 * @param value The value to convert
 * @returns The XDR-serialized contract argument
 *
 * @example
 * ```ts
 * const arg = toContractArg('hello');
 * const numArg = toContractArg(42);
 * ```
 */
export function toContractArg(value: ContractArg): xdr.ScVal {
  if (value === null) {
    return scVal.void();
  }

  if (typeof value === 'string') {
    // Check if it's an address
    if (value.startsWith('G') && value.length === 56) {
      return scVal.address(scVal.contractDataStellarAssetData(value));
    }
    return scVal.string(value);
  }

  if (typeof value === 'number') {
    if (Number.isInteger(value)) {
      return scVal.i128(value);
    }
    return scVal.i128(Math.floor(value));
  }

  if (typeof value === 'boolean') {
    return scVal.boolean(value);
  }

  if (Array.isArray(value)) {
    return scVal.vec(value.map((v) => toContractArg(v as ContractArg)));
  }

  if (typeof value === 'object') {
    const fields = Object.entries(value).map(([key, val]) => ({
      key: scVal.symbolFromString(key),
      val: toContractArg(val as ContractArg),
    }));
    return scVal.map(fields);
  }

  throw new Error(`Unsupported argument type: ${typeof value}`);
}

/**
 * Convert a Soroban contract return value to native JavaScript
 *
 * @param scval The XDR-encoded contract value
 * @returns The native JavaScript value
 *
 * @example
 * ```ts
 * const result = fromContractValue(xdrValue);
 * ```
 */
export function fromContractValue(scval: xdr.ScVal): unknown {
  const type = scval.switch().name;

  switch (type) {
    case 'scValTypeVoid':
      return null;

    case 'scValTypeStatusOk':
      return true;

    case 'scValTypeStatusErr':
      return false;

    case 'scValTypeUint32':
      return scval.u32()!.low;

    case 'scValTypeInt32':
      return scval.i32()!.low;

    case 'scValTypeUint64':
      return scval.u64()!.toNumber();

    case 'scValTypeInt64':
      return scval.i64()!.toNumber();

    case 'scValTypeUint128':
      return scval.u128()!.hi.toString(16) + scval.u128()!.lo.toString(16);

    case 'scValTypeInt128':
      return scval.i128()!.hi.toString(16) + scval.i128()!.lo.toString(16);

    case 'scValTypeUint256':
      return scval.u256()!.map((v) => v.toString(16)).join('');

    case 'scValTypeInt256':
      return scval.i256()!.map((v) => v.toString(16)).join('');

    case 'scValTypeBytes':
      return Buffer.from(scval.bytes()!.buffer).toString('base64');

    case 'scValTypeString':
      return scval.str()!.toString();

    case 'scValTypeSymbol':
      return scval.sym()!.toString();

    case 'scValTypeVec':
      return scval.vec()!.map((v) => fromContractValue(v));

    case 'scValTypeMap':
      return scval.map()!.reduce(
        (acc: Record<string, unknown>, entry) => {
          const key = fromContractValue(entry.key());
          const val = fromContractValue(entry.val());
          if (typeof key === 'string') {
            acc[key] = val;
          }
          return acc;
        },
        {}
      );

    case 'scValTypeContractInstance':
      return scval.instance()!.executable();

    default:
      throw new Error(`Unknown ScVal type: ${type}`);
  }
}

/**
 * Parse error response from Soroban RPC
 *
 * @param errorData The error data from RPC response
 * @returns Human-readable error message
 *
 * @example
 * ```ts
 * const message = parseRpcError(errorData);
 * ```
 */
export function parseRpcError(errorData: string | undefined): string {
  if (!errorData) {
    return 'Unknown error from Soroban RPC';
  }

  try {
    // Try to parse as JSON
    const parsed = JSON.parse(errorData);
    if (typeof parsed === 'object' && parsed !== null) {
      if ('message' in parsed) {
        return String(parsed.message);
      }
      return JSON.stringify(parsed);
    }
  } catch {
    // Not JSON, return as-is
  }

  // Common Soroban error patterns
  if (errorData.includes('simulation failed')) {
    return 'Transaction simulation failed. Check your contract arguments and balance.';
  }

  if (errorData.includes('tx_failed')) {
    return 'Transaction failed to execute on the network.';
  }

  if (errorData.includes('insufficient_balance')) {
    return 'Insufficient balance to cover transaction fees.';
  }

  if (errorData.includes('expired')) {
    return 'Transaction expired. Please try again.';
  }

  if (errorData.includes('host_function_not_supported')) {
    return 'This operation is not supported on the current network.';
  }

  return `Soroban RPC Error: ${errorData}`;
}

/**
 * Convert transaction to XDR string
 *
 * @param tx The transaction object
 * @returns XDR string
 *
 * @example
 * ```ts
 * const xdrString = txToXdr(transaction);
 * ```
 */
export function txToXdr(tx: EnvelopeType): string {
  if (tx instanceof FeeBumpTransaction) {
    return tx.toEnvelope().toXDR('base64');
  }
  return tx.toEnvelope().toXDR('base64');
}

/**
 * Convert XDR string to transaction
 *
 * @param xdr The XDR string
 * @returns Transaction object
 *
 * @example
 * ```ts
 * const tx = xdrToTx(xdrString);
 * ```
 */
export function xdrToTx(xdrString: string): EnvelopeType {
  const envelope = xdr.TransactionEnvelope.fromXDR(xdrString, 'base64');
  if (envelope.switch().name === 'envelopeTypeTx') {
    return new Transaction(envelope.v1()!.tx(), envelope.v1()!.signatures());
  }
  if (envelope.switch().name === 'envelopeTypeFeeBump') {
    return new FeeBumpTransaction(
      envelope.feeBump()!.tx(),
      envelope.feeBump()!.signatures()
    );
  }
  throw new Error('Unknown envelope type');
}

/**
 * Add fee to transaction
 *
 * @param tx The transaction
 * @param fee The fee in stroops per operation
 * @returns New transaction with updated fee
 *
 * @example
 * ```ts
 * const feeBumpTx = addFee(tx, '50000');
 * ```
 */
export function addFee(tx: Transaction, fee: string): Transaction {
  const baseFeeNum = parseInt(fee, 10);
  const txBaseFee = parseInt(tx.fee, 10);
  const newFee = (baseFeeNum * tx.operations.length).toString();

  if (txBaseFee === baseFeeNum * tx.operations.length) {
    return tx;
  }

  return new TransactionBuilder(tx.source, {
    fee: newFee,
    networkPassphrase: tx.networkPassphrase,
  })
    .addOperation(tx.operations[0]!)
    .setOperationsMemo(tx.memo)
    .setTimebounds(tx.timebounds)
    .build();
}

/**
 * Get minimum fee for contract invocation
 * Based on network congestion and operation complexity
 *
 * @param networkPassphrase The network passphrase
 * @returns Minimum fee in stroops
 *
 * @example
 * ```ts
 * const fee = getMinimumFee(Networks.TESTNET_NETWORK_PASSPHRASE);
 * ```
 */
export function getMinimumFee(networkPassphrase: string): string {
  const baselineRate = 100; // stroops per operation
  const networkMultiplier = networkPassphrase.includes('Test') ? 1 : 1.5;
  return Math.ceil(baselineRate * networkMultiplier).toString();
}

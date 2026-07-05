# Example Counter Contract

A production-ready reference implementation of a Soroban smart contract demonstrating core patterns for the React integration.

## Features

- **Instance Storage**: Uses `env.storage().instance()` for counter state
- **Authentication**: Implements `require_auth()` for user authentication
- **Events**: Emits contract events for state changes
- **Comprehensive Tests**: Full unit test coverage using Soroban's mock environment

## Contract Interface

### `init(admin: Address) -> Result<(), ContractError>`

Initialize the counter to zero. Requires authentication from the admin address.

```rust
contract.init(admin_address)?;
```

### `get() -> Result<i32, ContractError>`

Get the current counter value. Read-only, no signature required.

```rust
let value = contract.get()?;
// Returns: 0 initially
```

### `increment(caller: Address) -> Result<i32, ContractError>`

Increment the counter by 1. Requires authentication from the caller.

```rust
let new_value = contract.increment(caller_address)?;
// Returns: new counter value
```

### `add(caller: Address, amount: i32) -> Result<i32, ContractError>`

Increment the counter by a custom amount. Requires authentication from the caller.

```rust
let new_value = contract.add(caller_address, 5)?;
// Returns: new counter value
```

### `reset(admin: Address) -> Result<(), ContractError>`

Reset the counter to zero. Requires authentication from the admin address.

```rust
contract.reset(admin_address)?;
```

## Build

### Prerequisites

- Rust >= 1.75.0
- `wasm32-unknown-unknown` target

```bash
rustup target add wasm32-unknown-unknown
```

### Compile

```bash
cargo build --target wasm32-unknown-unknown --release
```

The compiled WASM binary will be at:
```
target/wasm32-unknown-unknown/release/example_counter.wasm
```

### Optimize

Optionally optimize the WASM with `wasm-opt`:

```bash
npm install -g wasm-opt
wasm-opt -Oz -o example_counter_optimized.wasm target/wasm32-unknown-unknown/release/example_counter.wasm
```

## Test

Run the included unit tests:

```bash
cargo test
```

Tests cover:
- Contract initialization
- Counter reading
- Single increment
- Custom amount addition
- Reset functionality

Example test output:
```
running 5 tests
test tests::test_init_and_get ... ok
test tests::test_increment ... ok
test tests::test_add_with_amount ... ok
test tests::test_reset ... ok
test tests::test_not_initialized ... ok

test result: ok. 5 passed; 0 failed; 0 ignored; 0 measured
```

## Deployment

Deploy to Stellar Testnet:

```bash
export SOROBAN_SECRET_KEY=<your-secret-key>
bash ../../scripts/deploy.sh testnet
```

Deploy to Mainnet:

```bash
export SOROBAN_SECRET_KEY=<your-secret-key>
bash ../../scripts/deploy.sh mainnet
```

The deployment script will:
1. Build the contract
2. Optimize the WASM
3. Deploy to the network
4. Generate TypeScript bindings
5. Output the contract ID

## Architecture

### Storage

The contract uses **instance storage** for the counter value:

```rust
const COUNTER_KEY: Symbol = Symbol::short("COUNTER");
let counter = Counter { count: 0 };
storage.set(&COUNTER_KEY, &counter);
```

Instance storage is optimized for frequently accessed state.

### Authentication

All mutating operations require authentication:

```rust
pub fn increment(env: Env, caller: soroban_sdk::Address) -> Result<i32, ContractError> {
    caller.require_auth();  // Wallet signature required
    // ... proceed with operation
}
```

### Events

State changes emit events for off-chain indexing:

```rust
env.events().publish(
    (Symbol::new(env, "increment"), Symbol::new(env, "counter")),
    Val::from_i32(env, counter.count),
);
```

## Usage with React

### Generate Bindings

```bash
cd ../../scripts
soroban contract bindings typescript \
  --wasm ../contracts/example_counter/target/wasm32-unknown-unknown/release/example_counter.wasm \
  --output-dir ../packages/soroban-react-core/src/generated
```

### Use in React

```tsx
import { useContract } from '@soroban-react-core/library';

const CONTRACT_ID = 'CBQHD3V2H2U5U7Y...';

const counterAbi = {
  init: { type: 'write', params: ['Address'] },
  get: { type: 'read', params: [] },
  increment: { type: 'write', params: ['Address'] },
  add: { type: 'write', params: ['Address', 'i32'] },
  reset: { type: 'write', params: ['Address'] },
};

export function Counter() {
  const contract = useContract(CONTRACT_ID, counterAbi);
  const [value, setValue] = useState(0);

  const handleIncrement = async () => {
    try {
      const result = await (contract.increment as any)([]);
      console.log('Transaction:', result.hash);
      setValue(prev => prev + 1);
    } catch (error) {
      console.error('Failed:', error);
    }
  };

  return (
    <button onClick={handleIncrement}>
      Increment: {value}
    </button>
  );
}
```

## Error Handling

The contract defines custom error types:

```rust
#[repr(u32)]
pub enum ContractError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
}
```

These map to React error states through the library's error handling:

```tsx
const { error } = useTransaction();
// "Contract already initialized"
// "Counter not initialized"
```

## Gas Considerations

Typical operation costs (Testnet):

| Operation | CPU Instructions | Memory | Notes |
|-----------|------------------|--------|-------|
| `init` | ~100K | ~2KB | One-time setup |
| `get` | ~50K | ~1KB | Read-only |
| `increment` | ~150K | ~2KB | Requires signature |
| `add` | ~150K | ~2KB | Custom amount |
| `reset` | ~120K | ~2KB | Requires signature |

## Best Practices

1. **Authentication**: Always require authentication for state-changing operations
2. **Events**: Emit events for important state changes for off-chain indexing
3. **Error Handling**: Use custom error types for clarity
4. **Storage**: Choose appropriate storage type (Instance, Persistent, Temporary)
5. **Testing**: Test all code paths including error conditions

## Resources

- [Soroban Documentation](https://developers.stellar.org/soroban)
- [Soroban SDK Reference](https://docs.rs/soroban-sdk/)
- [Stellar Testnet](https://developers.stellar.org/docs/testnet)
- [Contract Examples](https://github.com/stellar/rs-soroban-sdk/tree/main/soroban-sdk/examples)

## License

Apache License 2.0 - see LICENSE file

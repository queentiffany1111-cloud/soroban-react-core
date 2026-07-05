#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
NETWORK="${1:-testnet}"
CONTRACT_NAME="example_counter"
WASM_DIR="target/wasm32-unknown-unknown/release"
BINDINGS_DIR="packages/soroban-react-core/src/generated"

# Network configuration
if [ "$NETWORK" = "testnet" ]; then
  NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
  RPC_URL="https://soroban-testnet.stellar.org/"
  HORIZON_URL="https://horizon-testnet.stellar.org"
  SOROBAN_NETWORK="testnet"
elif [ "$NETWORK" = "mainnet" ]; then
  NETWORK_PASSPHRASE="Public Global Stellar Network ; September 2015"
  RPC_URL="https://soroban-mainnet.stellar.org/"
  HORIZON_URL="https://horizon.stellar.org"
  SOROBAN_NETWORK="mainnet"
else
  echo -e "${RED}Error: Unknown network '${NETWORK}'${NC}"
  echo "Usage: $0 [testnet|mainnet]"
  exit 1
fi

echo -e "${YELLOW}================================================${NC}"
echo -e "${YELLOW}Soroban Contract Deployment Script${NC}"
echo -e "${YELLOW}================================================${NC}"
echo -e "${YELLOW}Network: ${NETWORK}${NC}"
echo -e "${YELLOW}Passphrase: ${NETWORK_PASSPHRASE}${NC}"
echo -e "${YELLOW}RPC URL: ${RPC_URL}${NC}"

# Step 1: Build the contract
echo -e "\n${YELLOW}[1/5] Building Soroban contract...${NC}"
cd contracts/${CONTRACT_NAME}

if ! cargo build --target wasm32-unknown-unknown --release; then
  echo -e "${RED}Contract build failed${NC}"
  exit 1
fi

WASM_FILE="${WASM_DIR}/${CONTRACT_NAME}.wasm"
if [ ! -f "$WASM_FILE" ]; then
  # Try alternative path with underscore replacement
  WASM_FILE="${WASM_DIR}/$(echo ${CONTRACT_NAME} | tr - _).wasm"
fi

if [ ! -f "$WASM_FILE" ]; then
  echo -e "${RED}WASM file not found at expected location${NC}"
  echo "Looking for: $WASM_FILE"
  exit 1
fi

echo -e "${GREEN}✓ Contract built successfully${NC}"
echo -e "${GREEN}  WASM: ${WASM_FILE}${NC}"

# Step 2: Optimize WASM with wasm-opt (if available)
echo -e "\n${YELLOW}[2/5] Optimizing WASM bytecode...${NC}"

OPTIMIZED_WASM="${WASM_DIR}/${CONTRACT_NAME}_optimized.wasm"

if command -v wasm-opt &> /dev/null; then
  wasm-opt -Oz -o "${OPTIMIZED_WASM}" "${WASM_FILE}"
  echo -e "${GREEN}✓ WASM optimized${NC}"
  
  # Use optimized version
  WASM_FILE="${OPTIMIZED_WASM}"
else
  echo -e "${YELLOW}⚠ wasm-opt not installed, skipping optimization${NC}"
  echo -e "${YELLOW}  Install with: npm install -g wasm-opt${NC}"
fi

# Step 3: Get or create deployer account
echo -e "\n${YELLOW}[3/5] Setting up deployer account...${NC}"

if [ -z "$SOROBAN_SECRET_KEY" ]; then
  echo -e "${RED}Error: SOROBAN_SECRET_KEY environment variable not set${NC}"
  echo -e "${YELLOW}Usage:${NC}"
  echo -e "  export SOROBAN_SECRET_KEY=<your-secret-key>"
  echo -e "  $0 ${NETWORK}"
  exit 1
fi

echo -e "${GREEN}✓ Deployer account configured${NC}"

# Step 4: Deploy contract
echo -e "\n${YELLOW}[4/5] Deploying contract to ${NETWORK}...${NC}"

if ! soroban contract deploy \
  --wasm "${WASM_FILE}" \
  --source "${SOROBAN_SECRET_KEY}" \
  --network "${SOROBAN_NETWORK}" > /tmp/deploy_output.txt 2>&1; then
  echo -e "${RED}Deployment failed${NC}"
  cat /tmp/deploy_output.txt
  exit 1
fi

CONTRACT_ID=$(cat /tmp/deploy_output.txt | grep -oP 'Contract ID: \K[^ ]+' | head -1)
if [ -z "$CONTRACT_ID" ]; then
  # Try alternative parsing
  CONTRACT_ID=$(grep -oP "^[A-Z][A-Z0-9]{55}$" /tmp/deploy_output.txt | head -1)
fi

if [ -z "$CONTRACT_ID" ]; then
  echo -e "${RED}Failed to extract contract ID from deployment output${NC}"
  cat /tmp/deploy_output.txt
  exit 1
fi

echo -e "${GREEN}✓ Contract deployed successfully${NC}"
echo -e "${GREEN}  Contract ID: ${CONTRACT_ID}${NC}"

# Step 5: Generate TypeScript bindings
echo -e "\n${YELLOW}[5/5] Generating TypeScript bindings...${NC}"

mkdir -p "${BINDINGS_DIR}"

if command -v soroban &> /dev/null; then
  if ! soroban contract bindings typescript \
    --wasm "${WASM_FILE}" \
    --output-dir "${BINDINGS_DIR}" \
    --output-filename-pattern "{contract}.ts"; then
    echo -e "${YELLOW}⚠ Failed to generate bindings with soroban CLI${NC}"
    echo -e "${YELLOW}  Generating manual binding stub instead${NC}"
  fi
else
  echo -e "${YELLOW}⚠ soroban CLI not found, generating manual binding stub${NC}"
fi

# Generate a manual TypeScript binding stub if needed
if [ ! -f "${BINDINGS_DIR}/example_counter.ts" ]; then
  cat > "${BINDINGS_DIR}/example_counter.ts" << 'EOF'
/**
 * Generated binding stub for example_counter contract
 * Replace this with the actual binding from `soroban contract bindings typescript`
 */

import { Address, xdr } from '@stellar/stellar-sdk';

export interface ExampleCounterContract {
  init: (admin: Address) => Promise<void>;
  get: () => Promise<number>;
  increment: (caller: Address) => Promise<number>;
  add: (caller: Address, amount: number) => Promise<number>;
  reset: (admin: Address) => Promise<void>;
}

export const contractAbi = {
  init: { type: 'write', params: ['Address'] },
  get: { type: 'read', params: [] },
  increment: { type: 'write', params: ['Address'] },
  add: { type: 'write', params: ['Address', 'i32'] },
  reset: { type: 'write', params: ['Address'] },
};

export const COUNTER_CONTRACT_ID = '{{ REPLACE_WITH_CONTRACT_ID }}';
EOF

  sed -i "s/{{ REPLACE_WITH_CONTRACT_ID }}/${CONTRACT_ID}/g" "${BINDINGS_DIR}/example_counter.ts"
fi

echo -e "${GREEN}✓ TypeScript bindings generated${NC}"
echo -e "${GREEN}  Location: ${BINDINGS_DIR}${NC}"

# Create deployment summary
cat > "deployment-summary-${NETWORK}.txt" << EOF
=================================================
Soroban Contract Deployment Summary
=================================================

Network: ${NETWORK}
Passphrase: ${NETWORK_PASSPHRASE}
RPC URL: ${RPC_URL}
Horizon URL: ${HORIZON_URL}

Contract Name: ${CONTRACT_NAME}
Contract ID: ${CONTRACT_ID}
WASM File: ${WASM_FILE}

Deployment Time: $(date -u +'%Y-%m-%dT%H:%M:%SZ')

=================================================
Next Steps:
1. Save the Contract ID for your dApp configuration
2. Use the Contract ID in your React app:
   const CONTRACT_ID = '${CONTRACT_ID}';
3. Import the TypeScript bindings:
   import { contractAbi } from '@/generated/example_counter';
4. Start interacting with the contract through useContract hook

=================================================
EOF

echo -e "\n${GREEN}================================================${NC}"
echo -e "${GREEN}✓ Deployment Complete!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "${GREEN}Contract ID:${NC} ${CONTRACT_ID}"
echo ""
echo -e "${YELLOW}Summary saved to: deployment-summary-${NETWORK}.txt${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "  1. Update your .env with: NEXT_PUBLIC_COUNTER_CONTRACT_ID=${CONTRACT_ID}"
echo "  2. Run the demo app: npm run dev"
echo "  3. Connect your wallet and interact with the contract"

cd - > /dev/null

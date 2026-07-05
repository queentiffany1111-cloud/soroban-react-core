#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Soroban React Core - Environment Setup${NC}"
echo -e "${BLUE}================================================${NC}"

# Check Node.js
echo -e "\n${YELLOW}Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
  echo -e "${RED}✗ Node.js is not installed${NC}"
  echo "Please install Node.js 18.0.0 or higher from https://nodejs.org"
  exit 1
fi
NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js ${NODE_VERSION} found${NC}"

# Check npm
echo -e "\n${YELLOW}Checking npm...${NC}"
if ! command -v npm &> /dev/null; then
  echo -e "${RED}✗ npm is not installed${NC}"
  exit 1
fi
NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓ npm ${NPM_VERSION} found${NC}"

# Check Rust (for contract building)
echo -e "\n${YELLOW}Checking Rust installation...${NC}"
if command -v rustc &> /dev/null; then
  RUST_VERSION=$(rustc --version)
  echo -e "${GREEN}✓ ${RUST_VERSION} found${NC}"
else
  echo -e "${YELLOW}⚠ Rust is not installed (required for contract development)${NC}"
  echo "Install from: https://rustup.rs"
fi

# Check Soroban CLI
echo -e "\n${YELLOW}Checking Soroban CLI...${NC}"
if command -v soroban &> /dev/null; then
  SOROBAN_VERSION=$(soroban --version)
  echo -e "${GREEN}✓ ${SOROBAN_VERSION} found${NC}"
else
  echo -e "${YELLOW}⚠ Soroban CLI is not installed (required for deployments)${NC}"
  echo "Install with: cargo install soroban-cli"
fi

# Check wasm-opt
echo -e "\n${YELLOW}Checking wasm-opt...${NC}"
if command -v wasm-opt &> /dev/null; then
  echo -e "${GREEN}✓ wasm-opt found${NC}"
else
  echo -e "${YELLOW}⚠ wasm-opt is not installed (optional, for WASM optimization)${NC}"
  echo "Install with: npm install -g wasm-opt"
fi

# Install dependencies
echo -e "\n${YELLOW}Installing project dependencies...${NC}"
npm install

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ Dependencies installed${NC}"
else
  echo -e "${RED}✗ Failed to install dependencies${NC}"
  exit 1
fi

# Build the library
echo -e "\n${YELLOW}Building @soroban-react-core/library...${NC}"
npm run build

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ Library built${NC}"
else
  echo -e "${RED}✗ Failed to build library${NC}"
  exit 1
fi

# Test TypeScript compilation
echo -e "\n${YELLOW}Running type checks...${NC}"
npm run type-check

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ Type checks passed${NC}"
else
  echo -e "${YELLOW}⚠ Some type checking warnings (non-fatal)${NC}"
fi

echo -e "\n${GREEN}================================================${NC}"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "  1. Start the demo app:"
echo "     npm run dev --workspace=demo-app"
echo ""
echo "  2. To deploy the counter contract to Testnet:"
echo "     export SOROBAN_SECRET_KEY=<your-secret-key>"
echo "     bash scripts/deploy.sh testnet"
echo ""
echo "  3. Visit http://localhost:3000 in your browser"
echo ""
echo -e "${YELLOW}Documentation:${NC}"
echo "  - https://github.com/stellar/soroban-react-core"
echo "  - https://developers.stellar.org/soroban"
echo ""

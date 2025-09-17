# 🚀 Running Guide - Celo Token Factory

This guide will walk you through setting up, running, and testing the Celo Token Factory project.

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **npm** or **yarn**
3. **MetaMask** or another Celo-compatible wallet
4. **Celo testnet CELO** (for gas fees)

## 🎯 Quick Start

### Step 1: Environment Setup

1. **Navigate to the hardhat directory:**
   ```bash
   cd packages/hardhat
   ```

2. **Run the setup script:**
   ```bash
   ./setup.sh
   ```

3. **Configure your environment:**
   ```bash
   # Edit the .env file
   nano .env
   ```

   Add your configuration:
   ```bash
   # Your wallet private key (without 0x prefix)
   PRIVATE_KEY="your_private_key_here"
   
   # CeloScan API key (optional, for contract verification)
   CELOSCAN_API_KEY="your_celoscan_api_key"
   
   # API server port
   PORT=3001
   
   # Factory contract address (will be set after deployment)
   FACTORY_ADDRESS=""
   
   # WalletConnect project ID (for React app)
   WC_PROJECT_ID="your_walletconnect_project_id"
   ```

4. **Test your environment configuration:**
   ```bash
   node test-env.js
   ```

   This will verify that all required environment variables are set correctly.

### Step 2: Get Testnet CELO

1. **Visit the Celo faucet:** https://faucet.celo.org/alfajores
2. **Enter your wallet address**
3. **Receive testnet CELO** (usually 0.5 CELO)

### Step 3: Deploy Contracts

1. **Compile contracts:**
   ```bash
   npm run compile
   ```

2. **Deploy to Alfajores testnet:**
   ```bash
   npx hardhat run scripts/deploy.js --network alfajores
   ```

3. **Note the factory address** from the output and update your `.env` file:
   ```bash
   FACTORY_ADDRESS="0x..."  # Address from deployment output
   ```

### Step 4: Start the API Server

1. **Navigate to the API directory:**
   ```bash
   cd api
   ```

2. **Start the server:**
   ```bash
   # For production
   npm start
   
   # For development (with auto-reload)
   npm run dev
   ```

3. **Verify the server is running:**
   ```bash
   curl http://localhost:3001
   ```

## 🧪 Testing the API

### Test 1: Check API Health

```bash
curl http://localhost:3001/api/tokens
```

Expected response:
```json
{
  "tokens": [],
  "message": "No tokens found"
}
```

### Test 2: Create a Token

```bash
curl -X POST http://localhost:3001/api/tokens/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Test Token",
    "symbol": "MTT",
    "initialSupply": "1000000000000000000000",
    "decimals": 18,
    "icon": "https://example.com/icon.png",
    "description": "A test token for demonstration"
  }'
```

Expected response:
```json
{
  "success": true,
  "tokenAddress": "0x...",
  "transactionHash": "0x...",
  "message": "Token created successfully"
}
```

### Test 3: List All Tokens

```bash
curl http://localhost:3001/api/tokens
```

Expected response:
```json
{
  "tokens": [
    {
      "address": "0x...",
      "name": "My Test Token",
      "symbol": "MTT",
      "totalSupply": "1000000000000000000000",
      "decimals": 18,
      "icon": "https://example.com/icon.png",
      "description": "A test token for demonstration"
    }
  ]
}
```

### Test 4: Get Token Details

```bash
curl http://localhost:3001/api/tokens/0x...  # Replace with actual token address
```

## 🔧 Advanced Testing

### Test with Hardhat

1. **Run all tests:**
   ```bash
   npm test
   ```

2. **Run specific test:**
   ```bash
   npx hardhat test test/MiniPay.ts
   ```

3. **Run with coverage:**
   ```bash
   npx hardhat coverage
   ```

### Test Contract Deployment

1. **Deploy to local network:**
   ```bash
   npx hardhat node
   ```

2. **In another terminal, deploy contracts:**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

### Test API Endpoints

1. **Create token with custom parameters:**
   ```bash
   curl -X POST http://localhost:3001/api/tokens/create \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Custom Token",
       "symbol": "CTK",
       "initialSupply": "500000000000000000000",
       "decimals": 6,
       "icon": "https://example.com/custom-icon.png",
       "description": "A custom token with 6 decimals"
     }'
   ```

2. **Test error handling (missing fields):**
   ```bash
   curl -X POST http://localhost:3001/api/tokens/create \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Incomplete Token"
     }'
   ```

## 🐛 Troubleshooting

### Common Issues

1. **"Insufficient CELO balance"**
   - Get more testnet CELO from the faucet
   - Check your wallet balance: `curl http://localhost:3001/api/balance/{address}`

2. **"Contract not found"**
   - Ensure contracts are compiled: `npm run compile`
   - Check if factory is deployed and address is correct in `.env`

3. **"API server not responding"**
   - Check if server is running: `ps aux | grep node`
   - Check port availability: `lsof -i :3001`
   - Restart the server: `cd api && npm start`

4. **"Transaction failed"**
   - Check gas limits and fees
   - Ensure wallet has sufficient balance
   - Verify network configuration

### Debug Mode

1. **Enable debug logging in API:**
   ```bash
   DEBUG=* npm start
   ```

2. **Check Hardhat logs:**
   ```bash
   npx hardhat run scripts/deploy.js --network alfajores --verbose
   ```

## 📊 Monitoring

### Check API Status

```bash
# Health check
curl http://localhost:3001/health

# API version
curl http://localhost:3001/api/version
```

### Monitor Transactions

1. **Check transaction status:**
   ```bash
   curl http://localhost:3001/api/transaction/{tx_hash}
   ```

2. **View recent transactions:**
   ```bash
   curl http://localhost:3001/api/transactions
   ```

## 🎉 Success!

Once you've completed all the tests, your Celo Token Factory is ready for:

- ✅ Creating custom tokens
- ✅ Managing token metadata
- ✅ API integration
- ✅ Web interface access
- ✅ Production deployment

## 📚 Additional Resources

- [Celo Documentation](https://docs.celo.org/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [CeloScan](https://celoscan.io/)
- [Celo Faucet](https://faucet.celo.org/alfajores) 
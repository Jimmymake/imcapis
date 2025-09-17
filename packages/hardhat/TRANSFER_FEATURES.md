# 🔄 Token Transfer & Signing Features

## 🎯 Overview

This document outlines the new token transfer and transaction signing capabilities added to the Celo Token Factory API.

## ✨ New Features

### 1. 🔄 Token Transfers
- **Single Transfer**: Transfer tokens from one address to another
- **Batch Transfer**: Transfer tokens to multiple addresses in one request
- **Balance Checking**: Get token balances for any address
- **Flexible Signing**: Use default wallet or provide custom private key

### 2. 👛 Wallet Management
- **Wallet Info**: Get default wallet information and CELO balance
- **Token Balances**: Get all token balances for any wallet address
- **Balance Tracking**: Monitor token balances before and after transfers

### 3. 🔐 Transaction Signing
- **External Signing**: Sign transactions for external execution
- **Transaction Execution**: Execute previously signed transactions
- **Flexible Gas**: Automatic gas estimation with configurable limits

## 🚀 API Endpoints

### Transfer Endpoints

#### POST `/api/tokens/transfer`
Transfer tokens from one address to another.

```bash
curl -X POST http://localhost:3001/api/tokens/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0x...",
    "to": "0x...",
    "amount": "1000000000000000000",
    "privateKey": "optional_private_key"
  }'
```

#### POST `/api/tokens/batch-transfer`
Transfer tokens to multiple addresses in one request.

```bash
curl -X POST http://localhost:3001/api/tokens/batch-transfer \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0x...",
    "transfers": [
      {"to": "0x...", "amount": "1000000000000000000"},
      {"to": "0x...", "amount": "2000000000000000000"}
    ],
    "privateKey": "optional_private_key"
  }'
```

#### GET `/api/tokens/{tokenAddress}/balance/{address}`
Get the balance of a specific token for an address.

```bash
curl http://localhost:3001/api/tokens/0x.../balance/0x...
```

### Wallet Endpoints

#### GET `/api/wallet/info`
Get information about the default wallet.

```bash
curl http://localhost:3001/api/wallet/info
```

#### GET `/api/wallet/tokens/{address}`
Get all token balances for a specific wallet address.

```bash
curl http://localhost:3001/api/wallet/tokens/0x...
```

### Transaction Signing Endpoints

#### POST `/api/transaction/sign`
Sign a transaction for external execution.

```bash
curl -X POST http://localhost:3001/api/transaction/sign \
  -H "Content-Type: application/json" \
  -d '{
    "to": "0x...",
    "data": "0x...",
    "value": "0",
    "gasLimit": "21000",
    "privateKey": "optional_private_key"
  }'
```

#### POST `/api/transaction/execute`
Execute a previously signed transaction.

```bash
curl -X POST http://localhost:3001/api/transaction/execute \
  -H "Content-Type: application/json" \
  -d '{
    "signedTransaction": "0x..."
  }'
```

## 🧪 Testing

### Run Transfer Tests
```bash
# Navigate to hardhat directory
cd packages/hardhat

# Run the transfer test script
node test-transfers.js
```

### Manual Testing Examples

#### 1. Transfer Tokens
```bash
# Transfer 1 token to another address
curl -X POST http://localhost:3001/api/tokens/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0x...",
    "to": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "amount": "1000000000000000000"
  }'
```

#### 2. Batch Transfer
```bash
# Transfer to multiple addresses
curl -X POST http://localhost:3001/api/tokens/batch-transfer \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0x...",
    "transfers": [
      {"to": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6", "amount": "500000000000000000"},
      {"to": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6", "amount": "300000000000000000"}
    ]
  }'
```

#### 3. Check Balances
```bash
# Check token balance for an address
curl http://localhost:3001/api/tokens/0x.../balance/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6

# Get all token balances for a wallet
curl http://localhost:3001/api/wallet/tokens/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
```

## 🔧 Configuration

### Environment Variables
The transfer functionality uses the same environment variables as the main API:

```bash
# Required
PRIVATE_KEY=your_private_key_here
FACTORY_ADDRESS=0x...

# Optional
PORT=3001
CELOSCAN_API_KEY=your_celoscan_api_key
WC_PROJECT_ID=your_walletconnect_project_id
```

### Gas Configuration
- **Automatic Estimation**: Gas is automatically estimated for transfers
- **20% Buffer**: 20% buffer is added to gas estimates for safety
- **Configurable**: Gas limits can be overridden in requests

## 🛡️ Security Features

### 1. Input Validation
- ✅ Address format validation
- ✅ Amount validation
- ✅ Token existence verification
- ✅ Balance checking before transfers

### 2. Error Handling
- ✅ Comprehensive error messages
- ✅ Transaction failure handling
- ✅ Balance insufficient errors
- ✅ Invalid address errors

### 3. Private Key Security
- ✅ Optional private key input
- ✅ Default wallet fallback
- ✅ Secure key handling
- ✅ No key logging

## 📊 Response Formats

### Successful Transfer
```json
{
  "success": true,
  "transactionHash": "0x...",
  "from": "0x...",
  "to": "0x...",
  "amount": "1000000000000000000",
  "message": "Successfully transferred 1.0 tokens to 0x..."
}
```

### Batch Transfer
```json
{
  "success": true,
  "totalTransfers": 2,
  "successfulTransfers": 2,
  "failedTransfers": 0,
  "results": [
    {
      "to": "0x...",
      "amount": "1000000000000000000",
      "success": true,
      "transactionHash": "0x..."
    }
  ],
  "message": "Batch transfer completed. 2 successful, 0 failed"
}
```

### Token Balance
```json
{
  "success": true,
  "tokenAddress": "0x...",
  "address": "0x...",
  "balance": "1000000000000000000",
  "formattedBalance": "1.0",
  "decimals": "18",
  "name": "My Token",
  "symbol": "MTK"
}
```

## 🎯 Use Cases

### 1. Token Distribution
- Distribute tokens to multiple addresses
- Airdrop campaigns
- Reward distribution

### 2. Token Trading
- Transfer tokens between users
- Marketplace transactions
- Peer-to-peer transfers

### 3. Wallet Management
- Check token balances
- Monitor wallet activity
- Balance tracking

### 4. External Integration
- Sign transactions for external systems
- Execute signed transactions
- Third-party wallet integration

## 🚨 Important Notes

1. **Gas Fees**: All transfers require CELO for gas fees
2. **Balance Checking**: Always check balances before transfers
3. **Private Keys**: Never send private keys in production
4. **Testnet**: Use Alfajores testnet for testing
5. **Error Handling**: Always handle potential errors in your application

## 📚 Additional Resources

- [API Endpoints Documentation](./API_ENDPOINTS.md)
- [Running Guide](./RUNNING_GUIDE.md)
- [Environment Setup](./ENVIRONMENT_UPDATE.md)
- [Celo Documentation](https://docs.celo.org/)
- [Ethers.js Documentation](https://docs.ethers.org/) 
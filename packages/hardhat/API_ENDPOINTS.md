# API Endpoints Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints use the wallet configured in the `.env` file for signing transactions.

---

## Token Management

### 1. Create Token
**POST** `/api/tokens/create`

Creates a new ERC20 token.

**Request Body:**
```json
{
  "name": "My Token",
  "symbol": "MTK",
  "initialSupply": "1000000",
  "decimals": 18,
  "icon": "🪙",
  "description": "My custom token"
}
```

**Response:**
```json
{
  "success": true,
  "tokenAddress": "0x...",
  "transactionHash": "0x...",
  "name": "My Token",
  "symbol": "MTK"
}
```

### 2. Mint Tokens
**POST** `/api/tokens/mint`

Mints new tokens to a specified address.

**Request Body:**
```json
{
  "tokenAddress": "0x...",
  "to": "0x...",
  "amount": "1000"
}
```

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "amount": "1000",
  "to": "0x..."
}
```

### 3. Burn Tokens
**POST** `/api/tokens/burn`

Burns tokens from the caller's balance.

**Request Body:**
```json
{
  "tokenAddress": "0x...",
  "amount": "100"
}
```

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "amount": "100"
}
```

### 4. Update Token Metadata
**PUT** `/api/tokens/metadata`

Updates token metadata (icon and description).

**Request Body:**
```json
{
  "tokenAddress": "0x...",
  "icon": "🌟",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "icon": "🌟",
  "description": "Updated description"
}
```

### 5. Get All Tokens
**GET** `/api/tokens`

Returns all tokens created by the factory.

**Response:**
```json
{
  "success": true,
  "tokens": [
    {
      "address": "0x...",
      "name": "Token 1",
      "symbol": "TK1"
    }
  ]
}
```

### 6. Get Token Details
**GET** `/api/tokens/:tokenAddress`

Returns detailed information about a specific token.

**Response:**
```json
{
  "success": true,
  "token": {
    "address": "0x...",
    "name": "Token Name",
    "symbol": "TKN",
    "decimals": 18,
    "totalSupply": "1000000",
    "icon": "🪙",
    "description": "Token description"
  }
}
```

---

## Token Transfer

### 7. Transfer Tokens
**POST** `/api/tokens/transfer`

Transfers tokens from the configured wallet to another address.

**Request Body:**
```json
{
  "tokenAddress": "0x...",
  "to": "0x...",
  "amount": "100"
}
```

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "from": "0x...",
  "to": "0x...",
  "amount": "100"
}
```

### 8. Batch Transfer Tokens
**POST** `/api/tokens/batch-transfer`

Transfers multiple tokens in one transaction.

**Request Body:**
```json
{
  "transfers": [
    {
      "tokenAddress": "0x...",
      "to": "0x...",
      "amount": "100"
    },
    {
      "tokenAddress": "0x...",
      "to": "0x...",
      "amount": "200"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "transfers": [
    {
      "tokenAddress": "0x...",
      "to": "0x...",
      "amount": "100",
      "status": "success"
    }
  ]
}
```

---

## Balance & Wallet Information

### 9. Get Token Balance
**GET** `/api/tokens/:tokenAddress/balance/:address`

Returns the balance of a specific token for a given address.

**Response:**
```json
{
  "success": true,
  "tokenAddress": "0x...",
  "address": "0x...",
  "balance": "1000",
  "formattedBalance": "1000.0"
}
```

### 10. Get Wallet Info
**GET** `/api/wallet/info`

Returns information about the configured wallet.

**Response:**
```json
{
  "success": true,
  "address": "0x...",
  "celoBalance": "0.5",
  "network": "Celo Mainnet",
  "factoryAddress": "0x..."
}
```

### 11. Get Wallet Token Balances
**GET** `/api/wallet/tokens/:address`

Returns all token balances for a specific wallet address.

**Response:**
```json
{
  "success": true,
  "address": "0x...",
  "tokens": [
    {
      "tokenAddress": "0x...",
      "name": "Token Name",
      "symbol": "TKN",
      "balance": "1000",
      "formattedBalance": "1000.0"
    }
  ]
}
```

---

## New APIs (Added)

### 12. List Issued Tokens
**GET** `/api/wallet/issued-tokens`

Returns all tokens issued by your wallet (the 0x1f... address) with detailed information.

**Response:**
```json
{
  "success": true,
  "walletAddress": "0x1f56039e150bbDa48A3cFde28e9d39B1986b6FA2",
  "totalTokens": 2,
  "tokens": [
    {
      "tokenAddress": "0x...",
      "name": "My Token",
      "symbol": "MTK",
      "decimals": "18",
      "totalSupply": "1000000000000000000000000",
      "balance": "1000000000000000000000000",
      "icon": "🪙",
      "description": "My custom token",
      "formattedBalance": "1000000.0",
      "formattedTotalSupply": "1000000.0"
    }
  ]
}
```

### 13. Check Transaction Status
**GET** `/api/transaction/:txHash/status`

Returns detailed status and information about a transaction by its hash.

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "from": "0x...",
  "to": "0x...",
  "value": "0",
  "gasLimit": "100000",
  "gasPrice": "20000000000",
  "maxFeePerGas": "20000000000",
  "maxPriorityFeePerGas": "1000000000",
  "nonce": 5,
  "data": "0x...",
  "chainId": 42220,
  "status": "confirmed",
  "isConfirmed": true,
  "confirmations": 12,
  "blockNumber": 53684009,
  "gasUsed": "50000",
  "effectiveGasPrice": "20000000000",
  "cumulativeGasUsed": "50000",
  "tokenEvents": [
    {
      "event": "TokenCreated",
      "tokenAddress": "0x...",
      "name": "My Token",
      "symbol": "MTK"
    }
  ],
  "timestamp": "2024-08-07T06:35:20.000Z"
}
```

### 14. List Total Assets by Address
**GET** `/api/wallet/:address/assets`

Returns comprehensive asset information for any address, including CELO balance and all token holdings.

**Response:**
```json
{
  "success": true,
  "address": "0x...",
  "celoBalance": "500000000000000000",
  "celoBalanceFormatted": "0.5",
  "tokenCount": 2,
  "tokens": [
    {
      "tokenAddress": "0x...",
      "name": "Token Name",
      "symbol": "TKN",
      "decimals": "18",
      "balance": "1000000000000000000000",
      "formattedBalance": "1000.0",
      "icon": "🪙",
      "description": "Token description"
    }
  ],
  "totalTokenValue": "1000000000000000000000",
  "totalAssets": "1500000000000000000000",
  "totalAssetsFormatted": "1.5",
  "timestamp": "2024-08-07T06:35:20.000Z"
}
```

---

## Transaction Management

### 15. Sign Transaction
**POST** `/api/transaction/sign`

Signs a raw transaction for external execution.

**Request Body:**
```json
{
  "to": "0x...",
  "data": "0x...",
  "value": "0.1",
  "gasLimit": "21000",
  "privateKey": "0x..." // Optional, uses default if not provided
}
```

**Response:**
```json
{
  "success": true,
  "signedTransaction": "0x...",
  "transactionHash": "0x...",
  "from": "0x...",
  "to": "0x...",
  "value": "0.1",
  "gasLimit": "21000"
}
```

### 16. Execute Signed Transaction
**POST** `/api/transaction/execute`

Broadcasts a previously signed transaction.

**Request Body:**
```json
{
  "signedTransaction": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "transactionHash": "0x...",
  "blockNumber": 53684009,
  "gasUsed": "21000",
  "effectiveGasPrice": "20000000000",
  "status": "success"
}
```

---

## Health Check

### 17. Health Check
**GET** `/api/health`

Returns API health status.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-08-07T06:35:20.000Z"
}
```

---

## Testing

You can test these new APIs using the provided test script:

```bash
cd packages/hardhat
node test-new-apis.js
```

This will test all three new endpoints and show you the responses.

---

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200`: Success
- `400`: Bad Request (missing/invalid parameters)
- `404`: Not Found (transaction/address not found)
- `500`: Internal Server Error

Error responses include a descriptive message:
```json
{
  "error": "Error description"
}
``` 
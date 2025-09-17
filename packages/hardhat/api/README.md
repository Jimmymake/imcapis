# Token Factory API (Celo Mainnet)

This service exposes a REST API to interact with the Token Factory smart contract on the Celo network. The server is preconfigured to use Celo Mainnet via `https://forno.celo.org`.

## Prerequisites

- Node.js 18+
- A Celo wallet private key with CELO for gas on Mainnet
- Deployed `TokenFactory` contract address on Mainnet (or deploy yours from `packages/hardhat`)

## Environment Setup

1) Copy `.env.template` from the parent hardhat folder and create `.env` (the server loads `../.env`):

```bash
cd packages/hardhat
cp .env.template .env
```

2) Edit `packages/hardhat/.env` and set:

```dotenv
PRIVATE_KEY=your_private_key_without_0x
FACTORY_ADDRESS=0xYourMainnetFactoryAddress
PORT=3001
```

Notes:
- `PRIVATE_KEY` can be provided with or without `0x`. The server will normalize it.
- Ensure the wallet has enough CELO on Mainnet for gas (≥ 0.1 CELO recommended).

## Install & Run

```bash
cd packages/hardhat/api
npm install
npm start
# or for auto-reload
npm run dev
```

Health check:
```bash
curl http://localhost:${PORT:-3001}/api/health
```

## Base URL

- Local: `http://localhost:3001`
- When deployed, replace with your server URL. The chain provider remains Celo Mainnet by default.

## Quick Verify (Wallet & Factory)

```bash
curl http://localhost:3001/api/wallet/info | jq
```
Expected fields: `address`, `celoBalance`, `factoryAddress`.

## Core Endpoints (Mainnet)

All transactions are sent to Celo Mainnet using your configured wallet.

1) Create Token
```bash
curl -X POST http://localhost:3001/api/tokens/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Mainnet Token",
    "symbol": "MMT",
    "initialSupply": "1000000000000000000000",
    "decimals": 18,
    "icon": "https://example.com/icon.png",
    "description": "Issued on Celo Mainnet"
  }'
```

2) Get All Tokens
```bash
curl http://localhost:3001/api/tokens | jq
```

3) Get Token Info
```bash
TOKEN=0xYourTokenAddress
curl http://localhost:3001/api/tokens/$TOKEN | jq
```

4) Mint Tokens
```bash
curl -X POST http://localhost:3001/api/tokens/mint \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0xYourTokenAddress",
    "to": "0xRecipient",
    "amount": "1000000000000000000"
  }'
```

5) Burn Tokens
```bash
curl -X POST http://localhost:3001/api/tokens/burn \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0xYourTokenAddress",
    "amount": "1000000000000000000"
  }'
```

6) Transfer Tokens
```bash
curl -X POST http://localhost:3001/api/tokens/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0xYourTokenAddress",
    "to": "0xRecipient",
    "amount": "1000000000000000000"
  }'
```

7) Get Token Balance
```bash
TOKEN=0xYourTokenAddress
ADDRESS=0xAnyAddress
curl http://localhost:3001/api/tokens/$TOKEN/balance/$ADDRESS | jq
```

8) User Tokens
```bash
ADDRESS=0xAnyAddress
curl http://localhost:3001/api/tokens/user/$ADDRESS | jq
```

9) Issued Tokens by Server Wallet
```bash
curl http://localhost:3001/api/wallet/issued-tokens | jq
```

10) Wallet Assets Summary
```bash
ADDRESS=0xAnyAddress
curl http://localhost:3001/api/wallet/$ADDRESS/assets | jq
```

11) Transaction Status (filtered for collection account)
```bash
TX=0xYourTxHash
curl http://localhost:3001/api/transaction/$TX/status | jq
```

12) Sign & Execute Raw Transactions
```bash
# Sign (optionally pass a privateKey to override server default)
curl -X POST http://localhost:3001/api/transaction/sign \
  -H "Content-Type: application/json" \
  -d '{
    "to": "0x...",
    "data": "0x",
    "value": "0.01",
    "gasLimit": "21000"
  }'

# Execute
curl -X POST http://localhost:3001/api/transaction/execute \
  -H "Content-Type: application/json" \
  -d '{
    "signedTransaction": "0xYourSignedTx"
  }'
```

## Airtime Helpers (Optional)

- Send Airtime
```bash
curl -X POST http://localhost:3001/api/airtime/send \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+254700000000",
    "amount": 50
  }'
```

- Generate Airtime Token
```bash
curl -X POST http://localhost:3001/api/airtime/generate-token \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+254700000000",
    "amount": 50
  }'
```

## Deploying the Factory (if you don’t have one yet)

From `packages/hardhat`:

```bash
# Ensure .env is set with PRIVATE_KEY funded on Mainnet
npm install
npx hardhat run scripts/deploy.js --network celo

# Copy the resulting factory address into packages/hardhat/.env
FACTORY_ADDRESS=0xDeployedFactoryOnMainnet
```

## Troubleshooting

- Insufficient CELO: top up the wallet; mainnet transactions will fail otherwise.
- Wrong `FACTORY_ADDRESS`: ensure it is a valid deployed TokenFactory on Mainnet.
- CORS/local issues: use `curl`/Postman directly against `http://localhost:3001`.

## Security

- Never commit `.env`. Keep `PRIVATE_KEY` secret. Rotate if exposed.



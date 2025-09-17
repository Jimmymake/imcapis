# Celo Token Factory - Hardhat Project

This project allows you to create custom tokens on the Celo blockchain using a factory pattern.

## 🚀 Quick Start

### 1. Environment Setup

1. **Copy the environment template:**
   ```bash
   cp .env.template .env
   ```

2. **Configure your environment variables in `.env`:**
   ```bash
   # Hardhat Configuration
   PRIVATE_KEY="your_private_key_here"  # Without 0x prefix
   CELOSCAN_API_KEY="your_celoscan_api_key"  # Optional, for contract verification
   
   # API Configuration
   PORT=3001  # Default API port
   FACTORY_ADDRESS=""  # Will be set after deployment
   
   # React App Configuration
   WC_PROJECT_ID="your_walletconnect_project_id"  # Get from https://cloud.walletconnect.com/
   ```

### 2. Install Dependencies

```bash
# Install hardhat dependencies
npm install

# Install API dependencies
cd api
npm install
cd ..
```

### 3. Test Environment Variables

```bash
# Test if your environment variables are configured correctly
node test-env.js
```

This will show you:
- ✅ Which required variables are set
- ❌ Which required variables are missing
- ⚠️ Which optional variables are not set

### 4. Compile Contracts

```bash
npm run compile
```

### 5. Deploy Contracts

#### Deploy to Alfajores Testnet:
```bash
npx hardhat run scripts/deploy.js --network alfajores
```

#### Deploy to Celo Mainnet:
```bash
npx hardhat run scripts/deploy.js --network celo
```

### 6. Run the API Server

```bash
# Start the API server
cd api
npm start

# Or for development with auto-reload:
npm run dev
```

The API will be available at `http://localhost:3001`

## 🧪 Testing

### Run Hardhat Tests
```bash
npm test
```

### Test the API

1. **Start the API server** (see step 6 above)

2. **Test token creation via API:**
   ```bash
   curl -X POST http://localhost:3001/api/tokens/create \
     -H "Content-Type: application/json" \
     -d '{
       "name": "My Test Token",
       "symbol": "MTT",
       "initialSupply": "1000000000000000000000",
       "decimals": 18,
       "icon": "https://example.com/icon.png",
       "description": "A test token"
     }'
   ```

3. **Test token listing:**
   ```bash
   curl http://localhost:3001/api/tokens
   ```

4. **Test token details:**
   ```bash
   curl http://localhost:3001/api/tokens/{token_address}
   ```

## 📁 Project Structure

```
packages/hardhat/
├── contracts/           # Smart contracts
│   ├── TokenFactory.sol
│   ├── Token.sol
│   └── ...
├── scripts/            # Deployment and utility scripts
│   ├── deploy.js
│   ├── setupTestnet.js
│   └── ...
├── test/              # Test files
├── api/               # Express.js API server
│   ├── server.js
│   ├── package.json
│   └── public/
├── hardhat.config.ts  # Hardhat configuration
└── .env.template      # Environment variables template
```

## 🔧 Configuration

### Networks

- **Alfajores Testnet**: `https://alfajores-forno.celo-testnet.org`
- **Celo Mainnet**: `https://forno.celo.org`

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PRIVATE_KEY` | Your wallet private key (without 0x) | Yes |
| `CELOSCAN_API_KEY` | CeloScan API key for verification | No |
| `PORT` | API server port (default: 3001) | No |
| `FACTORY_ADDRESS` | Deployed factory contract address | Yes (after deployment) |
| `WC_PROJECT_ID` | WalletConnect project ID | Yes (for React app) |

## 🎯 API Endpoints

### POST `/api/tokens/create`
Create a new token.

**Request Body:**
```json
{
  "name": "Token Name",
  "symbol": "TKN",
  "initialSupply": "1000000000000000000000",
  "decimals": 18,
  "icon": "https://example.com/icon.png",
  "description": "Token description"
}
```

### GET `/api/tokens`
List all tokens created by the factory.

### GET `/api/tokens/{address}`
Get details of a specific token.

## 🚨 Important Notes

1. **Private Key Security**: Never commit your `.env` file to version control
2. **Testnet First**: Always test on Alfajores testnet before mainnet
3. **Gas Fees**: Ensure your wallet has sufficient CELO for gas fees
4. **Contract Verification**: Use CeloScan API key for automatic contract verification

## 🆘 Troubleshooting

### Common Issues

1. **Insufficient CELO Balance**
   - Get testnet CELO from: https://faucet.celo.org/alfajores

2. **Contract Not Found**
   - Ensure contracts are compiled: `npm run compile`
   - Check if factory is deployed and address is correct

3. **API Connection Issues**
   - Verify API server is running on correct port
   - Check CORS settings if calling from frontend

4. **Transaction Failures**
   - Check gas limits and fees
   - Ensure wallet has sufficient balance
   - Verify network configuration

## 📚 Additional Resources

- [Celo Documentation](https://docs.celo.org/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [CeloScan](https://celoscan.io/)

# 🚀 Celo Mainnet Deployment Guide

## 📋 Prerequisites

Before deploying to mainnet, ensure you have:

1. **Real CELO** - You need actual CELO tokens for gas fees
2. **Private Key** - Your wallet private key (same as testnet)
3. **CeloScan API Key** - For contract verification (optional but recommended)
4. **Tested on Testnet** - All functionality tested on Alfajores

## 💰 Funding Requirements

### Minimum CELO Required
- **Deployment**: ~0.1-0.5 CELO (depending on gas prices)
- **Operations**: ~0.1-1 CELO per month (for token creation and transfers)
- **Recommended**: Start with **2-5 CELO** for comfortable operations

### How to Get CELO
1. **Buy CELO** from exchanges:
   - [Coinbase](https://coinbase.com)
   - [Binance](https://binance.com)
   - [Kraken](https://kraken.com)
   - [KuCoin](https://kucoin.com)

2. **Transfer to your wallet**:
   - Use MetaMask or any Celo-compatible wallet
   - Ensure you're on Celo mainnet (not testnet)

## 🔧 Pre-Deployment Checklist

### 1. Environment Configuration
```bash
# Update your .env file for mainnet
PRIVATE_KEY=your_real_private_key_here
FACTORY_ADDRESS=""  # Will be set after deployment
CELOSCAN_API_KEY=your_celoscan_api_key  # Optional but recommended
PORT=3001
WC_PROJECT_ID=your_walletconnect_project_id
```

### 2. Test on Testnet First
```bash
# Ensure everything works on testnet
cd packages/hardhat
npm test
node test-transfers.js
```

### 3. Verify Wallet Balance
```bash
# Check your CELO balance
curl http://localhost:3001/api/wallet/info
```

## 🚀 Mainnet Deployment Steps

### Step 1: Deploy Contracts to Mainnet

```bash
# Navigate to hardhat directory
cd packages/hardhat

# Deploy to Celo mainnet
npx hardhat run scripts/deploy.js --network celo
```

**Expected Output:**
```
🚀 Deploying TokenFactory to Celo mainnet...
✅ TokenFactory deployed to: 0x...
📝 Transaction Hash: 0x...
🌐 View on CeloScan: https://celoscan.io/address/0x...
```

### Step 2: Update Environment Variables

After deployment, update your `.env` file with the new factory address:

```bash
# Update .env file
FACTORY_ADDRESS="0x..."  # New factory address from deployment
```

### Step 3: Verify Contracts (Optional but Recommended)

```bash
# Verify the factory contract
npx hardhat verify --network celo 0x...  # Replace with your factory address
```

### Step 4: Update API Configuration

```bash
# Restart the API server with new configuration
cd api
npm start
```

## 🔍 Post-Deployment Verification

### 1. Check Contract Deployment
```bash
# Verify contract is deployed
curl http://localhost:3001/api/wallet/info
```

### 2. Test Token Creation
```bash
# Create a test token on mainnet
curl -X POST http://localhost:3001/api/tokens/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Mainnet Token",
    "symbol": "MMT",
    "initialSupply": "1000000000000000000000",
    "decimals": 18,
    "icon": "https://example.com/icon.png",
    "description": "My first mainnet token"
  }'
```

### 3. Test Token Transfer
```bash
# Test token transfer on mainnet
curl -X POST http://localhost:3001/api/tokens/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0x...",
    "to": "0x...",
    "amount": "1000000000000000000"
  }'
```

## 🌐 Mainnet URLs and Resources

### Network Information
- **Network Name**: Celo Mainnet
- **Chain ID**: 42220
- **RPC URL**: https://forno.celo.org
- **Block Explorer**: https://celoscan.io
- **Faucet**: N/A (use real CELO)

### Useful Links
- [CeloScan](https://celoscan.io) - Block explorer
- [Celo Dashboard](https://celo.org/dashboard) - Network statistics
- [Celo Documentation](https://docs.celo.org/) - Official docs

## 💡 Gas Optimization

### Gas Settings for Mainnet
```javascript
// Recommended gas settings for mainnet
const gasSettings = {
  maxFeePerGas: ethers.parseUnits('20', 'gwei'),      // 20 gwei
  maxPriorityFeePerGas: ethers.parseUnits('1', 'gwei'), // 1 gwei
  gasLimit: 500000  // Adjust based on contract complexity
};
```

### Gas Estimation
- **Token Creation**: ~300,000 - 500,000 gas
- **Token Transfer**: ~65,000 - 100,000 gas
- **Batch Transfer**: ~100,000 - 200,000 gas per transfer

## 🛡️ Security Considerations

### 1. Private Key Security
- ✅ Never commit private keys to version control
- ✅ Use environment variables
- ✅ Consider hardware wallets for large amounts
- ✅ Regular key rotation

### 2. Contract Security
- ✅ Verify contracts on CeloScan
- ✅ Test thoroughly on testnet
- ✅ Audit contracts if handling large amounts
- ✅ Monitor contract activity

### 3. API Security
- ✅ Use HTTPS in production
- ✅ Implement rate limiting
- ✅ Add authentication if needed
- ✅ Monitor API usage

## 📊 Monitoring and Maintenance

### 1. Balance Monitoring
```bash
# Check CELO balance regularly
curl http://localhost:3001/api/wallet/info
```

### 2. Transaction Monitoring
- Monitor transactions on [CeloScan](https://celoscan.io)
- Set up alerts for large transactions
- Track gas usage and costs

### 3. Contract Monitoring
- Monitor contract events
- Track token creation and transfers
- Monitor for unusual activity

## 🚨 Important Warnings

### ⚠️ Real Money
- **Mainnet uses real CELO** - not testnet tokens
- **Transactions cost real money** - gas fees are paid in CELO
- **No refunds** - transactions are irreversible
- **Test thoroughly** - mistakes cost real money

### ⚠️ Security
- **Secure your private keys** - never share them
- **Backup your wallet** - use secure backup methods
- **Monitor transactions** - check for unauthorized activity
- **Use hardware wallets** - for large amounts

## 🔄 Migration from Testnet

### 1. Data Migration
- Export token data from testnet
- Document all testnet addresses
- Plan migration strategy

### 2. User Communication
- Inform users about mainnet launch
- Provide migration instructions
- Set up support channels

### 3. Testing
- Test all functionality on mainnet
- Verify contract interactions
- Test user workflows

## 📞 Support and Resources

### Official Resources
- [Celo Discord](https://chat.celo.org/) - Community support
- [Celo Forum](https://forum.celo.org/) - Technical discussions
- [Celo Documentation](https://docs.celo.org/) - Official docs

### Emergency Contacts
- **Technical Issues**: Celo Discord #developers
- **Security Issues**: security@celo.org
- **General Support**: support@celo.org

## 🎉 Going Live Checklist

- [ ] Tested all functionality on testnet
- [ ] Funded wallet with real CELO
- [ ] Deployed contracts to mainnet
- [ ] Verified contracts on CeloScan
- [ ] Updated environment variables
- [ ] Tested token creation on mainnet
- [ ] Tested token transfers on mainnet
- [ ] Set up monitoring and alerts
- [ ] Documented deployment details
- [ ] Informed stakeholders

## 🚀 Success!

Once you've completed all steps, your Celo Token Factory will be live on mainnet with real CELO! 

**Remember**: Start small, test thoroughly, and monitor everything closely. Mainnet is for real money, so take it seriously! 💰 
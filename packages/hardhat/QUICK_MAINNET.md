# 🚀 Quick Mainnet Deployment Guide

## ⚡ Fast Track to Mainnet

### 1. Get Real CELO
```bash
# Buy CELO from exchanges:
# - Coinbase: https://coinbase.com
# - Binance: https://binance.com
# - Kraken: https://kraken.com
# - KuCoin: https://kucoin.com

# Transfer to your wallet (MetaMask or Celo wallet)
# Ensure you're on Celo mainnet (not testnet)
```

### 2. Check Your Balance
```bash
# Check CELO balance (need at least 0.1 CELO)
curl http://localhost:3001/api/wallet/info
```

### 3. Deploy to Mainnet
```bash
# Navigate to hardhat directory
cd packages/hardhat

# Deploy using the script
npx hardhat run deploy-mainnet.js --network celo

# Or deploy manually
npx hardhat run scripts/deploy.js --network celo
```

### 4. Update Environment
```bash
# After deployment, update .env file
FACTORY_ADDRESS="0x..."  # New factory address from deployment
```

### 5. Restart API
```bash
# Restart API with new configuration
cd api
npm start
```

### 6. Test on Mainnet
```bash
# Test token creation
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

## 💰 Funding Requirements

| Activity | CELO Required | Notes |
|----------|---------------|-------|
| **Deployment** | 0.1-0.5 CELO | One-time cost |
| **Token Creation** | 0.01-0.05 CELO | Per token |
| **Token Transfer** | 0.001-0.01 CELO | Per transfer |
| **Monthly Operations** | 0.1-1 CELO | Depending on usage |

**Recommended Starting Amount: 2-5 CELO**

## 🔗 Mainnet Resources

- **Block Explorer**: https://celoscan.io
- **Network Stats**: https://celo.org/dashboard
- **Documentation**: https://docs.celo.org/
- **Community**: https://chat.celo.org/

## ⚠️ Important Warnings

1. **Real Money**: Mainnet uses real CELO - not testnet tokens
2. **No Refunds**: Transactions are irreversible
3. **Test First**: Always test on testnet before mainnet
4. **Secure Keys**: Keep your private keys secure
5. **Monitor**: Watch your transactions and balances

## 🚨 Emergency Contacts

- **Technical Issues**: Celo Discord #developers
- **Security Issues**: security@celo.org
- **General Support**: support@celo.org

## ✅ Success Checklist

- [ ] Have real CELO in wallet
- [ ] Tested on testnet
- [ ] Deployed contracts to mainnet
- [ ] Updated environment variables
- [ ] Tested token creation
- [ ] Tested token transfers
- [ ] Set up monitoring
- [ ] Documented deployment

## 🎯 Next Steps After Deployment

1. **Verify Contracts** on CeloScan
2. **Set up Monitoring** for transactions
3. **Test All Features** thoroughly
4. **Document Everything** for future reference
5. **Plan Scaling** strategy

---

**Remember**: Mainnet is for real money. Start small, test thoroughly, and monitor everything closely! 💰 
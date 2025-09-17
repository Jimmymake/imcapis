# 🎯 Go Live Checklist - Celo Mainnet

## ✅ Pre-Launch Checklist

### 1. Testing Complete
- [ ] All functionality tested on Alfajores testnet
- [ ] Token creation works
- [ ] Token transfers work
- [ ] Batch transfers work
- [ ] API endpoints tested
- [ ] Error handling verified

### 2. Funding Ready
- [ ] Real CELO purchased (2-5 CELO recommended)
- [ ] CELO transferred to deployment wallet
- [ ] Wallet balance verified (minimum 0.1 CELO)
- [ ] Backup wallet prepared (optional)

### 3. Environment Configured
- [ ] `.env` file updated with real private key
- [ ] `FACTORY_ADDRESS` cleared (will be set after deployment)
- [ ] `CELOSCAN_API_KEY` set (optional but recommended)
- [ ] `WC_PROJECT_ID` configured (if using React app)

## 🚀 Launch Steps

### Step 1: Deploy to Mainnet
```bash
# Navigate to hardhat directory
cd packages/hardhat

# Deploy using the script
npx hardhat run deploy-mainnet.js --network celo

# Or deploy manually
npx hardhat run scripts/deploy.js --network celo
```

**Expected Output:**
```
🚀 Celo Mainnet Deployment Script
==================================

🔑 Deploying from: 0x...
💰 CELO Balance: 2.5 CELO

1. 🏗️  Deploying CustomToken implementation...
   ✅ CustomToken deployed to: 0x...

2. 🏭 Deploying TokenFactory...
   ✅ TokenFactory deployed to: 0x...
   📝 Transaction Hash: 0x...
   🌐 View on CeloScan: https://celoscan.io/address/0x...

🎉 Deployment Successful!
========================
🏭 Factory Address: 0x...
🔧 Implementation: 0x...
📝 Transaction: 0x...
🌐 Explorer: https://celoscan.io/address/0x...
```

### Step 2: Update Environment
```bash
# Update .env file with new factory address
FACTORY_ADDRESS="0x..."  # Address from deployment output
```

### Step 3: Restart API
```bash
# Restart API with new configuration
cd api
npm start
```

### Step 4: Verify Deployment
```bash
# Check API is working with new factory
curl http://localhost:3001/api/wallet/info

# Should show new factory address
```

### Step 5: Test on Mainnet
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

## 🔍 Post-Launch Verification

### 1. Contract Verification
- [ ] Factory contract verified on CeloScan
- [ ] Implementation contract verified
- [ ] Contract addresses documented
- [ ] Transaction hashes saved

### 2. Functionality Testing
- [ ] Token creation works
- [ ] Token transfers work
- [ ] Batch transfers work
- [ ] Balance checking works
- [ ] All API endpoints respond

### 3. Monitoring Setup
- [ ] CeloScan bookmarked for monitoring
- [ ] Transaction alerts set up (optional)
- [ ] Balance monitoring configured
- [ ] Error logging enabled

## 💰 Cost Breakdown

| Activity | Estimated Cost | Notes |
|----------|----------------|-------|
| **Deployment** | 0.1-0.5 CELO | One-time |
| **Token Creation** | 0.01-0.05 CELO | Per token |
| **Token Transfer** | 0.001-0.01 CELO | Per transfer |
| **Monthly Operations** | 0.1-1 CELO | Varies by usage |

**Total Estimated Cost: 2-5 CELO for comfortable operations**

## 🛡️ Security Checklist

### Private Key Security
- [ ] Private key stored securely
- [ ] No private keys in code
- [ ] Environment variables used
- [ ] Backup wallet prepared

### Contract Security
- [ ] Contracts tested thoroughly
- [ ] No known vulnerabilities
- [ ] Access controls verified
- [ ] Emergency procedures documented

### API Security
- [ ] HTTPS enabled (for production)
- [ ] Rate limiting configured
- [ ] Input validation active
- [ ] Error handling secure

## 📊 Monitoring Plan

### Daily Monitoring
- [ ] Check CELO balance
- [ ] Monitor transaction activity
- [ ] Review error logs
- [ ] Check API health

### Weekly Monitoring
- [ ] Review gas usage
- [ ] Analyze transaction patterns
- [ ] Check contract events
- [ ] Update documentation

### Monthly Monitoring
- [ ] Review costs and usage
- [ ] Plan scaling strategy
- [ ] Update security measures
- [ ] Backup important data

## 🚨 Emergency Procedures

### If Something Goes Wrong
1. **Stop API server** immediately
2. **Check CeloScan** for transaction status
3. **Review error logs** for issues
4. **Contact support** if needed
5. **Document the issue** for future reference

### Emergency Contacts
- **Technical Issues**: Celo Discord #developers
- **Security Issues**: security@celo.org
- **General Support**: support@celo.org

## 🎉 Success Criteria

### Launch Successful When:
- [ ] Contracts deployed and verified
- [ ] API running with new factory
- [ ] Token creation tested
- [ ] Token transfers tested
- [ ] All endpoints responding
- [ ] Monitoring configured
- [ ] Documentation updated

### Production Ready When:
- [ ] All tests passing
- [ ] Security measures in place
- [ ] Monitoring active
- [ ] Support procedures documented
- [ ] Scaling plan prepared

## 📚 Documentation

### Required Documentation
- [ ] Deployment details
- [ ] Contract addresses
- [ ] API endpoints
- [ ] Security procedures
- [ ] Monitoring procedures
- [ ] Emergency contacts

### Optional Documentation
- [ ] User guides
- [ ] API documentation
- [ ] Troubleshooting guides
- [ ] FAQ

## 🎯 Next Steps After Launch

1. **Monitor Closely** - Watch for any issues
2. **Test Thoroughly** - Verify all functionality
3. **Document Everything** - Keep records of deployment
4. **Plan Scaling** - Prepare for growth
5. **Set up Support** - Ready for user questions

---

## 🚀 Ready to Launch?

If you've completed all the checklist items above, you're ready to go live on Celo mainnet!

**Remember**: This is real money. Start small, test thoroughly, and monitor everything closely. Good luck! 🎯 
#!/usr/bin/env node

const { ethers } = require('hardhat');
require('dotenv').config();

async function deployToMainnet() {
    console.log('🚀 Celo Mainnet Deployment Script');
    console.log('==================================\n');

    // Check environment variables
    if (!process.env.PRIVATE_KEY) {
        console.error('❌ Error: PRIVATE_KEY not found in .env file');
        console.error('Please add your PRIVATE_KEY to the .env file');
        process.exit(1);
    }

    if (!process.env.FACTORY_ADDRESS) {
        console.log('⚠️  FACTORY_ADDRESS not set - will deploy new factory');
    } else {
        console.log(`✅ Factory address found: ${process.env.FACTORY_ADDRESS}`);
    }

    try {
        // Get signer
        const [deployer] = await ethers.getSigners();
        console.log(`🔑 Deploying from: ${deployer.address}`);

        // Check balance
        const balance = await ethers.provider.getBalance(deployer.address);
        const celoBalance = ethers.formatEther(balance);
        console.log(`💰 CELO Balance: ${celoBalance} CELO`);

        if (parseFloat(celoBalance) < 0.1) {
            console.error('❌ Insufficient CELO balance. Need at least 0.1 CELO for deployment.');
            console.error('💡 Get CELO from: https://coinbase.com, https://binance.com, etc.');
            process.exit(1);
        }

        console.log('\n📋 Deployment Steps:');
        console.log('1. Deploy CustomToken implementation');
        console.log('2. Deploy TokenFactory');
        console.log('3. Verify contracts (optional)');
        console.log('4. Update environment variables\n');

        // Step 1: Deploy CustomToken implementation
        console.log('1. 🏗️  Deploying CustomToken implementation...');
        const CustomToken = await ethers.getContractFactory('CustomToken');
        const customToken = await CustomToken.deploy();
        await customToken.waitForDeployment();
        const customTokenAddress = await customToken.getAddress();
        console.log(`   ✅ CustomToken deployed to: ${customTokenAddress}`);

        // Step 2: Deploy TokenFactory
        console.log('\n2. 🏭 Deploying TokenFactory...');
        const TokenFactory = await ethers.getContractFactory('TokenFactory');
        const tokenFactory = await TokenFactory.deploy(customTokenAddress);
        await tokenFactory.waitForDeployment();
        const factoryAddress = await tokenFactory.getAddress();
        console.log(`   ✅ TokenFactory deployed to: ${factoryAddress}`);

        // Step 3: Get deployment info
        const factoryTx = tokenFactory.deploymentTransaction();
        console.log(`   📝 Transaction Hash: ${factoryTx.hash}`);
        console.log(`   🌐 View on CeloScan: https://celoscan.io/address/${factoryAddress}`);

        // Step 4: Verify deployment
        console.log('\n3. 🔍 Verifying deployment...');
        const factoryCode = await ethers.provider.getCode(factoryAddress);
        if (factoryCode === '0x') {
            console.error('❌ Factory deployment failed - no code at address');
            process.exit(1);
        }
        console.log('   ✅ Factory deployment verified');

        // Step 5: Test factory
        console.log('\n4. 🧪 Testing factory...');
        try {
            const tokenCount = await tokenFactory.getTokenCount();
            console.log(`   ✅ Factory is working - Token count: ${tokenCount}`);
        } catch (error) {
            console.error('❌ Factory test failed:', error.message);
            process.exit(1);
        }

        // Step 6: Generate environment update
        console.log('\n5. 📝 Environment Configuration:');
        console.log('=====================================');
        console.log('Update your .env file with:');
        console.log(`FACTORY_ADDRESS="${factoryAddress}"`);
        console.log('=====================================\n');

        // Step 7: Optional verification
        if (process.env.CELOSCAN_API_KEY) {
            console.log('6. 🔐 Contract Verification:');
            console.log('Run the following command to verify contracts:');
            console.log(`npx hardhat verify --network celo ${factoryAddress} ${customTokenAddress}`);
            console.log('\nOr verify manually on:');
            console.log(`https://celoscan.io/address/${factoryAddress}#code`);
        } else {
            console.log('6. 🔐 Contract Verification:');
            console.log('⚠️  CELOSCAN_API_KEY not set - skipping automatic verification');
            console.log('💡 Add CELOSCAN_API_KEY to .env for automatic verification');
            console.log(`🌐 Verify manually on: https://celoscan.io/address/${factoryAddress}#code`);
        }

        // Step 8: Success message
        console.log('\n🎉 Deployment Successful!');
        console.log('========================');
        console.log(`🏭 Factory Address: ${factoryAddress}`);
        console.log(`🔧 Implementation: ${customTokenAddress}`);
        console.log(`📝 Transaction: ${factoryTx.hash}`);
        console.log(`🌐 Explorer: https://celoscan.io/address/${factoryAddress}`);
        
        console.log('\n📋 Next Steps:');
        console.log('1. Update .env file with FACTORY_ADDRESS');
        console.log('2. Restart your API server');
        console.log('3. Test token creation on mainnet');
        console.log('4. Monitor transactions on CeloScan');
        console.log('5. Set up monitoring and alerts');

        console.log('\n⚠️  Important:');
        console.log('- This is mainnet - real CELO is being used');
        console.log('- Keep your private keys secure');
        console.log('- Monitor your contract activity');
        console.log('- Test thoroughly before production use');

    } catch (error) {
        console.error('❌ Deployment failed:', error.message);
        console.error('\n🔍 Troubleshooting:');
        console.error('1. Check your CELO balance');
        console.error('2. Verify your private key is correct');
        console.error('3. Ensure you have sufficient gas');
        console.error('4. Check network connectivity');
        process.exit(1);
    }
}

// Run deployment
deployToMainnet()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    }); 
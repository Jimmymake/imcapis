#!/usr/bin/env node

const { ethers } = require('ethers');
require('dotenv').config();

async function checkMainnetBalance() {
    console.log('🔍 Checking Celo Mainnet Balance');
    console.log('================================\n');

    try {
        // Connect to mainnet
        const provider = new ethers.JsonRpcProvider('https://forno.celo.org');
        
        // Get wallet address from private key
        const privateKey = process.env.PRIVATE_KEY;
        if (!privateKey) {
            console.error('❌ PRIVATE_KEY not found in .env file');
            process.exit(1);
        }

        const formattedPrivateKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
        const wallet = new ethers.Wallet(formattedPrivateKey, provider);
        const address = wallet.address;
        
        console.log(`🔑 Wallet Address: ${address}`);
        
        // Check balance
        const balance = await provider.getBalance(address);
        const celoBalance = ethers.formatEther(balance);
        
        console.log(`💰 Mainnet CELO Balance: ${celoBalance} CELO`);
        
        if (parseFloat(celoBalance) < 0.1) {
            console.log('\n❌ Insufficient CELO balance for deployment');
            console.log('💡 You need at least 0.1 CELO to deploy to mainnet');
            console.log('🔗 Get CELO from:');
            console.log('   - Coinbase: https://coinbase.com');
            console.log('   - Binance: https://binance.com');
            console.log('   - Kraken: https://kraken.com');
            console.log('   - KuCoin: https://kucoin.com');
        } else {
            console.log('\n✅ Sufficient CELO balance for deployment!');
            console.log('🚀 Ready to deploy to mainnet');
        }

    } catch (error) {
        console.error('❌ Error checking balance:', error.message);
        process.exit(1);
    }
}

checkMainnetBalance()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    }); 
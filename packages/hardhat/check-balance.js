const { ethers } = require("hardhat");

async function main() {
    console.log('🔍 Checking Celo Mainnet Balance');
    console.log('================================\n');

    try {
        // Get the signer
        const [deployer] = await ethers.getSigners();
        const address = deployer.address;
        
        console.log(`🔑 Wallet Address: ${address}`);
        
        // Check balance
        const balance = await ethers.provider.getBalance(address);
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

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    }); 
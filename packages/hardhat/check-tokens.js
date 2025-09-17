const { ethers } = require("hardhat");

async function checkTokens() {
    console.log('🔍 Checking Tokens in Factory');
    console.log('============================\n');

    const factoryAddress = '0x860D78C32Aa963ca12Cf69e8B285Dbf3b363dD92';

    try {
        // Get the provider
        const provider = new ethers.JsonRpcProvider('https://forno.celo.org');
        
        // Get the factory contract
        const TokenFactory = await ethers.getContractFactory('TokenFactory');
        const tokenFactory = TokenFactory.attach(factoryAddress).connect(provider);

        console.log(`🏭 Factory address: ${factoryAddress}`);

        // Get token count
        const tokenCount = await tokenFactory.getTokenCount();
        console.log(`📊 Total tokens created: ${tokenCount}`);

        if (tokenCount > 0) {
            // Get all tokens
            const allTokens = await tokenFactory.getAllTokens();
            console.log(`\n📋 All tokens:`);
            
            allTokens.forEach((token, i) => {
                console.log(`\n🏷️  Token ${i + 1}:`);
                console.log(`   Address: ${token.tokenAddress}`);
                console.log(`   Name: ${token.name}`);
                console.log(`   Symbol: ${token.symbol}`);
                console.log(`   Total Supply: ${token.totalSupply}`);
                console.log(`   Decimals: ${token.decimals}`);
                console.log(`   Creator: ${token.creator}`);
                console.log(`   Created At: ${new Date(token.createdAt * 1000).toISOString()}`);
            });
        } else {
            console.log(`\n❌ No tokens found in factory`);
        }

    } catch (error) {
        console.error('❌ Error checking tokens:', error.message);
    }
}

checkTokens()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    }); 
const hre = require("hardhat");

async function main() {
    console.log("🧪 Testing testnet deployment...");
    
    const provider = new hre.ethers.JsonRpcProvider('https://alfajores-forno.celo-testnet.org');
    const FACTORY_ADDRESS = '0xF166F2C80e0587C20d1AbD5594724f8eCfd0518f';
    
    try {
        // Check if the factory contract exists
        const code = await provider.getCode(FACTORY_ADDRESS);
        if (code === '0x') {
            console.log("❌ Factory contract not found on testnet");
            return;
        }
        
        console.log("✅ Factory contract found on testnet:", FACTORY_ADDRESS);
        
        // Get the factory contract
        const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
        const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
        
        // Check token count
        const count = await tokenFactory.getTokenCount();
        console.log("📊 Current token count:", count.toString());
        
        // Get all tokens
        const allTokens = await tokenFactory.getAllTokens();
        console.log("📋 Total tokens created:", allTokens.length);
        
        if (allTokens.length > 0) {
            console.log("\n🎯 Recent tokens:");
            allTokens.slice(-3).forEach((token, i) => {
                console.log(`   ${i + 1}. ${token.name} (${token.symbol}) - ${token.tokenAddress}`);
            });
        }
        
        console.log("\n🎉 Testnet deployment is working!");
        console.log("🌐 Explorer: https://alfajores.celoscan.io/address/" + FACTORY_ADDRESS);
        
    } catch (error) {
        console.error("❌ Error testing testnet:", error);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
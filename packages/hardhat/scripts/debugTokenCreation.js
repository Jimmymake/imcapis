const hre = require("hardhat");

async function main() {
    console.log("🔍 Debugging token creation issue...");
    
    const provider = new hre.ethers.JsonRpcProvider('https://alfajores-forno.celo-testnet.org');
    const FACTORY_ADDRESS = '0xF166F2C80e0587C20d1AbD5594724f8eCfd0518f';
    
    // Your wallet
    const privateKey = '0x44bfa155a77e42e7250a0257ae2edf130b9381a4f549edd5621544f43d576016';
    const wallet = new hre.ethers.Wallet(privateKey, provider);
    
    console.log("👤 Wallet address:", wallet.address);
    
    // Get the factory contract
    const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
    const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
    
    // Check if factory exists
    const code = await provider.getCode(FACTORY_ADDRESS);
    if (code === '0x') {
        console.log("❌ Factory contract not found!");
        return;
    }
    
    console.log("✅ Factory contract found");
    
    // Check implementation address
    const implementation = await tokenFactory.implementation();
    console.log("📦 Implementation address:", implementation);
    
    // Check if implementation exists
    const implCode = await provider.getCode(implementation);
    if (implCode === '0x') {
        console.log("❌ Implementation contract not found!");
        return;
    }
    
    console.log("✅ Implementation contract found");
    
    // Try to estimate gas for token creation
    try {
        const gasEstimate = await tokenFactory.connect(wallet).createToken.estimateGas(
            "Test Token",
            "TEST",
            1000000,
            18,
            "https://example.com/icon.png",
            "Test token description"
        );
        console.log("⛽ Gas estimate:", gasEstimate.toString());
    } catch (error) {
        console.log("❌ Gas estimation failed:", error.message);
        
        // Try to get more details about the error
        if (error.data) {
            console.log("📄 Error data:", error.data);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
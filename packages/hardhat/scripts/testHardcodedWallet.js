const hre = require("hardhat");

async function main() {
    console.log("🧪 Testing hardcoded wallet...");
    
    const provider = new hre.ethers.JsonRpcProvider('https://alfajores-forno.celo-testnet.org');
    
    // Hardcoded private key
    const privateKey = '0x44bfa155a77e42e7250a0257ae2edf130b9381a4f549edd5621544f43d576016';
    const wallet = new hre.ethers.Wallet(privateKey, provider);
    
    console.log("👤 Wallet address:", wallet.address);
    console.log("🔑 Private key:", privateKey);
    
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    const celoBalance = hre.ethers.formatEther(balance);
    
    console.log("💰 CELO balance:", celoBalance, "CELO");
    
    if (parseFloat(celoBalance) >= 0.1) {
        console.log("✅ Sufficient CELO balance for transactions!");
        
        // Test the factory contract
        const FACTORY_ADDRESS = '0xF166F2C80e0587C20d1AbD5594724f8eCfd0518f';
        const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
        const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
        
        const count = await tokenFactory.getTokenCount();
        console.log("📊 Current token count:", count.toString());
        
    } else {
        console.log("⚠️  Insufficient CELO balance!");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
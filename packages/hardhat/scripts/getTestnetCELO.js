const hre = require("hardhat");

async function main() {
    console.log("💰 Checking CELO balance and faucet info...");
    
    const provider = new hre.ethers.JsonRpcProvider('https://alfajores-forno.celo-testnet.org');
    
    // Your wallet address (derived from private key)
    const privateKey = '0x44bfa155a77e42e7250a0257ae2edf130b9381a4f549edd5621544f43d576016';
    const wallet = new hre.ethers.Wallet(privateKey, provider);
    const address = wallet.address;
    
    console.log("👤 Your wallet address:", address);
    
    // Check current balance
    const balance = await provider.getBalance(address);
    const celoBalance = hre.ethers.formatEther(balance);
    
    console.log("💰 Current CELO balance:", celoBalance, "CELO");
    
    if (parseFloat(celoBalance) < 0.1) {
        console.log("\n⚠️  Insufficient CELO balance!");
        console.log("🔗 Get testnet CELO from these faucets:");
        console.log("   1. https://faucet.celo.org/alfajores");
        console.log("   2. https://celo.org/developers/faucet");
        console.log("   3. https://faucet.celo.org/");
        
        console.log("\n📝 Steps to get CELO:");
        console.log("   1. Go to https://faucet.celo.org/alfajores");
        console.log("   2. Enter your wallet address:", address);
        console.log("   3. Request CELO (usually 0.5-1 CELO)");
        console.log("   4. Wait a few minutes for the transaction to confirm");
        console.log("   5. Try creating your token again");
        
        console.log("\n💡 Alternative: Use the Celo CLI faucet");
        console.log("   npx @celo/celocli account:new --network alfajores");
    } else {
        console.log("✅ Sufficient CELO balance for transactions!");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
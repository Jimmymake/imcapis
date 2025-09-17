const hre = require("hardhat");

async function main() {
    console.log("🔍 Testing wallet configuration...");
    
    // Load .env file
    require('dotenv').config();
    
    const provider = new hre.ethers.JsonRpcProvider('https://alfajores-forno.celo-testnet.org');
    
    // Get private key from .env
    const envPrivateKey = process.env.PRIVATE_KEY || '44bfa155a77e42e7250a0257ae2edf130b9381a4f549edd5621544f43d576016';
    const privateKey = envPrivateKey.startsWith('0x') ? envPrivateKey : `0x${envPrivateKey}`;
    
    console.log("🔑 Private key from .env:", envPrivateKey);
    console.log("🔑 Formatted private key:", privateKey);
    
    // Create wallet
    const wallet = new hre.ethers.Wallet(privateKey, provider);
    console.log("👤 Wallet address:", wallet.address);
    
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    const celoBalance = hre.ethers.formatEther(balance);
    
    console.log("💰 CELO balance:", celoBalance, "CELO");
    
    if (parseFloat(celoBalance) < 0.1) {
        console.log("⚠️  Insufficient CELO balance!");
        console.log("🔗 Get testnet CELO from: https://faucet.celo.org/alfajores");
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
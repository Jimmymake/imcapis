const hre = require("hardhat");

async function main() {
    console.log("🔧 Setting up testnet environment...");
    
    // Instructions for the user
    console.log("\n📋 STEP-BY-STEP INSTRUCTIONS:");
    console.log("1. Open MetaMask");
    console.log("2. Go to Account Details (three dots)");
    console.log("3. Click 'Export Private Key'");
    console.log("4. Enter your password");
    console.log("5. Copy the private key (without 0x prefix)");
    console.log("6. Use it in the API or set it as environment variable");
    
    console.log("\n🔑 ENVIRONMENT SETUP OPTIONS:");
    console.log("\nOption 1: Set environment variable");
    console.log("export PRIVATE_KEY=YOUR_PRIVATE_KEY_HERE");
    console.log("npx hardhat run scripts/deployScalableFactory.js --network alfajores");
    
    console.log("\nOption 2: Use in API directly");
    console.log("Send your private key in the API request body");
    
    console.log("\nOption 3: Create .env file");
    console.log("Create a .env file in the hardhat directory with:");
    console.log("PRIVATE_KEY=YOUR_PRIVATE_KEY_HERE");
    
    console.log("\n🌐 TESTNET DETAILS:");
    console.log("Network: Celo Alfajores Testnet");
    console.log("RPC URL: https://alfajores-forno.celo-testnet.org");
    console.log("Chain ID: 44787");
    console.log("Explorer: https://alfajores.celoscan.io");
    console.log("Factory Address: 0xF166F2C80e0587C20d1AbD5594724f8eCfd0518f");
    
    console.log("\n💰 GETTING TESTNET CELO:");
    console.log("1. Visit: https://faucet.celo.org/alfajores");
    console.log("2. Connect your wallet");
    console.log("3. Request testnet CELO");
    console.log("4. Wait for confirmation");
    
    console.log("\n🚀 READY TO DEPLOY!");
    console.log("Once you have your private key, you can:");
    console.log("- Deploy contracts: npx hardhat run scripts/deployScalableFactory.js --network alfajores");
    console.log("- Start API: cd api && node server.js");
    console.log("- Access frontend: http://localhost:3001");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
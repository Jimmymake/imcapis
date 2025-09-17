const hre = require("hardhat");

async function main() {
    console.log("🔍 Checking current deployment...");
    
    const provider = new hre.ethers.JsonRpcProvider('http://127.0.0.1:8545');
    
    // Check if the factory contract exists at the expected address
    const FACTORY_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
    
    try {
        const code = await provider.getCode(FACTORY_ADDRESS);
        if (code === '0x') {
            console.log("❌ Factory contract not found at expected address");
            console.log("🚀 Redeploying contracts...");
            
            // Deploy the contracts
            const CustomToken = await hre.ethers.getContractFactory("CustomToken");
            const customTokenImpl = await CustomToken.deploy();
            await customTokenImpl.waitForDeployment();
            const implAddress = await customTokenImpl.getAddress();
            console.log("✅ CustomToken implementation deployed to:", implAddress);
            
            const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
            const tokenFactory = await TokenFactory.deploy(implAddress);
            await tokenFactory.waitForDeployment();
            const factoryAddress = await tokenFactory.getAddress();
            console.log("✅ TokenFactory deployed to:", factoryAddress);
            
            console.log("\n🎉 Redeployment Complete!");
            console.log("📋 Summary:");
            console.log("   CustomToken Implementation:", implAddress);
            console.log("   TokenFactory:", factoryAddress);
            console.log("\n⚠️  Please update your API server with the new factory address:", factoryAddress);
            
        } else {
            console.log("✅ Factory contract found at:", FACTORY_ADDRESS);
            
            // Test the contract by calling a view function
            const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
            const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
            
            try {
                const count = await tokenFactory.getTokenCount();
                console.log("✅ Contract is working. Token count:", count.toString());
            } catch (error) {
                console.log("❌ Contract has issues:", error.message);
                console.log("🚀 Redeploying contracts...");
                
                // Redeploy
                const CustomToken = await hre.ethers.getContractFactory("CustomToken");
                const customTokenImpl = await CustomToken.deploy();
                await customTokenImpl.waitForDeployment();
                const implAddress = await customTokenImpl.getAddress();
                
                const newTokenFactory = await TokenFactory.deploy(implAddress);
                await newTokenFactory.waitForDeployment();
                const newFactoryAddress = await newTokenFactory.getAddress();
                
                console.log("✅ Redeployed TokenFactory to:", newFactoryAddress);
                console.log("⚠️  Please update your API server with the new factory address:", newFactoryAddress);
            }
        }
    } catch (error) {
        console.error("❌ Error checking deployment:", error);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
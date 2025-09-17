const hre = require("hardhat");

async function main() {
    console.log("🧪 Testing token creation and event emission...");
    
    const provider = new hre.ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const FACTORY_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
    
    // Get the factory contract
    const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
    const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
    
    // Get a signer
    const [signer] = await hre.ethers.getSigners();
    console.log("👤 Using signer:", signer.address);
    
    try {
        // Create a test token
        console.log("🚀 Creating test token...");
        const tx = await tokenFactory.connect(signer).createToken(
            "Test Token",
            "TEST",
            1000000,
            18,
            "https://example.com/icon.png",
            "Test token description"
        );
        
        console.log("📝 Transaction hash:", tx.hash);
        
        // Wait for the transaction to be mined
        const receipt = await tx.wait();
        console.log("✅ Transaction confirmed in block:", receipt.blockNumber);
        console.log("📊 Number of logs:", receipt.logs.length);
        
        // Check for TokenCreated event
        const events = await tokenFactory.queryFilter(
            tokenFactory.filters.TokenCreated(),
            receipt.blockNumber,
            receipt.blockNumber
        );
        
        if (events.length > 0) {
            const event = events[0];
            console.log("🎉 TokenCreated event found!");
            console.log("📍 Token Address:", event.args.tokenAddress);
            console.log("📝 Name:", event.args.name);
            console.log("🔤 Symbol:", event.args.symbol);
            console.log("💰 Total Supply:", event.args.totalSupply.toString());
            console.log("👤 Creator:", event.args.creator);
        } else {
            console.log("❌ No TokenCreated event found");
            
            // Try to parse logs manually
            console.log("🔍 Parsing logs manually...");
            for (let i = 0; i < receipt.logs.length; i++) {
                const log = receipt.logs[i];
                console.log(`📝 Log ${i}: address=${log.address}, topics=${log.topics.length}`);
                
                try {
                    const parsedLog = tokenFactory.interface.parseLog(log);
                    if (parsedLog && parsedLog.name === 'TokenCreated') {
                        console.log("✅ Found TokenCreated event in logs!");
                        console.log("📍 Token Address:", parsedLog.args[0]);
                        break;
                    }
                } catch (e) {
                    // Skip logs that can't be parsed
                    continue;
                }
            }
        }
        
    } catch (error) {
        console.error("❌ Error creating token:", error);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
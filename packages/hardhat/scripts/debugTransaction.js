const hre = require("hardhat");

async function main() {
    console.log("🔍 Debugging transaction...");
    
    const provider = new hre.ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const FACTORY_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
    
    // Transaction hash from the user's request
    const txHash = '0xe499a777bf39786d173fb0e2d81fe44681ea3464474402e6434e347abfa1396c';
    
    try {
        // Get transaction details
        const tx = await provider.getTransaction(txHash);
        console.log("📄 Transaction details:");
        console.log("   From:", tx.from);
        console.log("   To:", tx.to);
        console.log("   Value:", hre.ethers.formatEther(tx.value), "ETH");
        console.log("   Data length:", tx.data.length);
        
        // Get transaction receipt
        const receipt = await provider.getTransactionReceipt(txHash);
        console.log("\n📊 Transaction receipt:");
        console.log("   Block number:", receipt.blockNumber);
        console.log("   Gas used:", receipt.gasUsed.toString());
        console.log("   Status:", receipt.status === 1 ? "Success" : "Failed");
        console.log("   Logs count:", receipt.logs.length);
        
        if (receipt.logs.length === 0) {
            console.log("\n❌ No logs found in transaction!");
            console.log("This suggests the event is not being emitted properly.");
            
            // Check if the contract exists
            const code = await provider.getCode(FACTORY_ADDRESS);
            if (code === '0x') {
                console.log("❌ Factory contract not found at address:", FACTORY_ADDRESS);
            } else {
                console.log("✅ Factory contract exists at address:", FACTORY_ADDRESS);
                
                // Try to decode the transaction data
                const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
                const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
                
                try {
                    const decodedData = tokenFactory.interface.parseTransaction({ data: tx.data });
                    console.log("\n📝 Decoded transaction data:");
                    console.log("   Function:", decodedData.name);
                    console.log("   Args:", decodedData.args);
                } catch (e) {
                    console.log("❌ Could not decode transaction data:", e.message);
                }
            }
        } else {
            console.log("\n📝 Logs found:");
            receipt.logs.forEach((log, i) => {
                console.log(`   Log ${i}: address=${log.address}, topics=${log.topics.length}`);
            });
        }
        
    } catch (error) {
        console.error("❌ Error debugging transaction:", error);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
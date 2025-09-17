const hre = require("hardhat");

async function main() {
    const provider = new hre.ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const FACTORY_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
    
    // Transaction hash from the successful token creation
    const txHash = '0x03028b3a750cad2d529080535a9b44e94886550e1705f5328a143a914f95fa10';
    
    console.log(`🔍 Checking transaction: ${txHash}`);
    
    // Get transaction receipt
    const receipt = await provider.getTransactionReceipt(txHash);
    console.log(`📄 Transaction receipt found`);
    
    // Get the TokenFactory contract
    const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
    const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);
    
    // Look for TokenCreated events
    const events = await tokenFactory.queryFilter(
        tokenFactory.filters.TokenCreated(),
        receipt.blockNumber,
        receipt.blockNumber
    );
    
    if (events.length > 0) {
        const event = events[0];
        console.log(`🎉 Token Created Event Found!`);
        console.log(`📍 Token Address: ${event.args.tokenAddress}`);
        console.log(`📝 Name: ${event.args.name}`);
        console.log(`🔤 Symbol: ${event.args.symbol}`);
        console.log(`💰 Total Supply: ${event.args.totalSupply.toString()}`);
        console.log(`👤 Creator: ${event.args.creator}`);
    } else {
        console.log(`❌ No TokenCreated event found in transaction`);
        
        // Try to parse logs manually
        console.log(`🔍 Parsing logs manually...`);
        for (const log of receipt.logs) {
            try {
                const parsedLog = tokenFactory.interface.parseLog(log);
                if (parsedLog && parsedLog.name === 'TokenCreated') {
                    console.log(`🎉 Found TokenCreated event in logs!`);
                    console.log(`📍 Token Address: ${parsedLog.args[0]}`);
                    console.log(`📝 Name: ${parsedLog.args[1]}`);
                    console.log(`🔤 Symbol: ${parsedLog.args[2]}`);
                    console.log(`💰 Total Supply: ${parsedLog.args[3].toString()}`);
                    console.log(`👤 Creator: ${parsedLog.args[4]}`);
                    break;
                }
            } catch (e) {
                // Skip logs that can't be parsed
                continue;
            }
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
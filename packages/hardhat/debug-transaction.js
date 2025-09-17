const { ethers } = require("hardhat");

async function debugTransaction() {
    console.log('🔍 Debugging Transaction');
    console.log('========================\n');

    const txHash = '0x542185a7e6768251ba1d388918e239335b6158615dce36609a73d082476d8244';
    const factoryAddress = '0x860D78C32Aa963ca12Cf69e8B285Dbf3b363dD92';

    try {
        // Get the provider
        const provider = new ethers.JsonRpcProvider('https://forno.celo.org');
        
        // Get the factory contract
        const TokenFactory = await ethers.getContractFactory('TokenFactory');
        const tokenFactory = TokenFactory.attach(factoryAddress).connect(provider);

        console.log(`🔍 Analyzing transaction: ${txHash}`);
        console.log(`🏭 Factory address: ${factoryAddress}`);

        // Get transaction receipt
        const receipt = await provider.getTransactionReceipt(txHash);
        console.log(`📊 Transaction status: ${receipt.status === 1 ? 'Success' : 'Failed'}`);
        console.log(`📊 Block number: ${receipt.blockNumber}`);
        console.log(`📊 Logs count: ${receipt.logs.length}`);

        // Parse logs
        for (let i = 0; i < receipt.logs.length; i++) {
            const log = receipt.logs[i];
            console.log(`\n📝 Log ${i}:`);
            console.log(`   Address: ${log.address}`);
            console.log(`   Topics: ${log.topics.length}`);
            
            // Check if this is from our factory
            if (log.address.toLowerCase() === factoryAddress.toLowerCase()) {
                console.log(`   ✅ This is from our factory!`);
                
                try {
                    // Try to parse the log
                    const parsedLog = tokenFactory.interface.parseLog(log);
                    console.log(`   📋 Parsed event: ${parsedLog.name}`);
                    console.log(`   📋 Args:`, parsedLog.args);
                    
                    if (parsedLog.name === 'TokenCreated') {
                        console.log(`\n🎉 Found TokenCreated event!`);
                        console.log(`🏷️  Token Address: ${parsedLog.args.tokenAddress || parsedLog.args[0]}`);
                        console.log(`📝 Name: ${parsedLog.args.name || parsedLog.args[1]}`);
                        console.log(`🔤 Symbol: ${parsedLog.args.symbol || parsedLog.args[2]}`);
                        return;
                    }
                } catch (e) {
                    console.log(`   ⚠️  Could not parse log: ${e.message}`);
                }
            }
        }

        // If no TokenCreated event found, try querying for events
        console.log(`\n🔍 Querying for TokenCreated events...`);
        const events = await tokenFactory.queryFilter(
            tokenFactory.filters.TokenCreated(),
            receipt.blockNumber,
            receipt.blockNumber
        );

        if (events.length > 0) {
            console.log(`\n🎉 Found ${events.length} TokenCreated events!`);
            events.forEach((event, i) => {
                console.log(`\n📋 Event ${i}:`);
                console.log(`🏷️  Token Address: ${event.args.tokenAddress || event.args[0]}`);
                console.log(`📝 Name: ${event.args.name || event.args[1]}`);
                console.log(`🔤 Symbol: ${event.args.symbol || event.args[2]}`);
            });
        } else {
            console.log(`\n❌ No TokenCreated events found`);
        }

    } catch (error) {
        console.error('❌ Error debugging transaction:', error.message);
    }
}

debugTransaction()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    }); 
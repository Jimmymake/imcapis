const hre = require("hardhat");

async function main() {
    console.log("🔍 Checking IMC Token on Celo Alfajores testnet...");
    
    const provider = new hre.ethers.JsonRpcProvider('https://alfajores-forno.celo-testnet.org');
    const TOKEN_ADDRESS = '0xAeA0EE8ffE7AD92e807666115aDE74933647A1Fe';
    const WALLET_ADDRESS = '0x61D88C9c95C3340486894f4261E64463863c6856';
    
    // Get the CustomToken contract
    const CustomToken = await hre.ethers.getContractFactory("CustomToken");
    const token = CustomToken.attach(TOKEN_ADDRESS);
    
    try {
        // Check if token exists
        const code = await provider.getCode(TOKEN_ADDRESS);
        if (code === '0x') {
            console.log("❌ Token contract not found!");
            return;
        }
        
        console.log("✅ Token contract found!");
        
        // Get token details
        const name = await token.name();
        const symbol = await token.symbol();
        const decimals = await token.decimals();
        const totalSupply = await token.totalSupply();
        const owner = await token.owner();
        const icon = await token.tokenIcon();
        const description = await token.tokenDescription();
        
        // Get your balance
        const balance = await token.balanceOf(WALLET_ADDRESS);
        
        console.log("\n📊 Token Details:");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`🏷️  Name: ${name}`);
        console.log(`💎 Symbol: ${symbol}`);
        console.log(`🔢 Decimals: ${decimals}`);
        console.log(`💰 Total Supply: ${hre.ethers.formatUnits(totalSupply, decimals)} ${symbol}`);
        console.log(`👑 Owner: ${owner}`);
        console.log(`🖼️  Icon: ${icon}`);
        console.log(`📝 Description: ${description}`);
        console.log(`\n👤 Your Balance: ${hre.ethers.formatUnits(balance, decimals)} ${symbol}`);
        
        // Format total supply properly
        const formattedTotalSupply = hre.ethers.formatUnits(totalSupply, decimals);
        console.log(`\n📈 Total Supply (formatted): ${formattedTotalSupply} ${symbol}`);
        
        // Check on Celo Explorer
        console.log("\n🔗 View on Celo Explorer:");
        console.log(`https://explorer.celo.org/alfajores/token/${TOKEN_ADDRESS}`);
        console.log(`https://explorer.celo.org/alfajores/address/${TOKEN_ADDRESS}`);
        
        // Check transaction
        console.log("\n🔗 View Transaction:");
        console.log(`https://explorer.celo.org/alfajores/tx/0x7322dd16192070d1c4334ae17f5691a330fb8d090dcc358c057c45417109f323`);
        
    } catch (error) {
        console.log("❌ Error reading token:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
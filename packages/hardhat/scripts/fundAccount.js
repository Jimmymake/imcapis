const hre = require("hardhat");

async function main() {
    const provider = new hre.ethers.JsonRpcProvider('http://127.0.0.1:8545');
    
    // The account we want to fund
    const targetPrivateKey = '0x44bfa155a77e42e7250a0257ae2edf130b9381a4f549edd5621544f43d576016';
    const targetWallet = new hre.ethers.Wallet(targetPrivateKey, provider);
    const targetAddress = targetWallet.address;
    
    console.log(`🎯 Target Account: ${targetAddress}`);
    
    // Check current balance
    const balance = await provider.getBalance(targetAddress);
    console.log(`💰 Current Balance: ${hre.ethers.formatEther(balance)} ETH`);
    
    if (balance === 0n) {
        console.log(`⚠️  Account has no funds. Funding with 10 ETH...`);
        
        // Get the first Hardhat account (pre-funded)
        const [fundingAccount] = await hre.ethers.getSigners();
        console.log(`🏦 Funding from: ${fundingAccount.address}`);
        
        // Send 10 ETH to the target account
        const tx = await fundingAccount.sendTransaction({
            to: targetAddress,
            value: hre.ethers.parseEther("10")
        });
        
        await tx.wait();
        console.log(`✅ Funded ${targetAddress} with 10 ETH`);
        console.log(`📝 Transaction: ${tx.hash}`);
        
        // Check new balance
        const newBalance = await provider.getBalance(targetAddress);
        console.log(`💰 New Balance: ${hre.ethers.formatEther(newBalance)} ETH`);
    } else {
        console.log(`✅ Account already has sufficient funds`);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 
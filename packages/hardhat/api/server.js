const express = require('express');
const cors = require('cors');
const path = require('path');
const { ethers } = require('ethers');
const TokenFactory = require('../artifacts/contracts/TokenFactory.sol/TokenFactory.json');

// Load environment variables from the parent directory (hardhat folder)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to Celo mainnet
const provider = new ethers.JsonRpcProvider('https://forno.celo.org');

// Read values from environment variables
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS;
const PRIVATE_KEY = process.env.PRIVATE_KEY;

// Validate required environment variables
if (!PRIVATE_KEY) {
    console.error('❌ Error: PRIVATE_KEY not found in .env file');
    console.error('Please add your PRIVATE_KEY to the .env file');
    process.exit(1);
}

if (!FACTORY_ADDRESS) {
    console.error('❌ Error: FACTORY_ADDRESS not found in .env file');
    console.error('Please add your FACTORY_ADDRESS to the .env file after deploying the contract');
    process.exit(1);
}

// Format private key (ensure it has 0x prefix)
const formattedPrivateKey = PRIVATE_KEY.startsWith('0x') ? PRIVATE_KEY : `0x${PRIVATE_KEY}`;

// Create wallet instance
const wallet = new ethers.Wallet(formattedPrivateKey, provider);

console.log('🔍 Environment Configuration:');
console.log(`   📍 Factory Address: ${FACTORY_ADDRESS}`);
console.log(`   🔑 Wallet Address: ${wallet.address}`);
console.log(`   🔑 Private Key: ${formattedPrivateKey.substring(0, 10)}...`);
console.log(`   🌐 Network: Celo Mainnet`);
console.log(`   🚀 API Port: ${PORT}`);

// Initialize contract
const tokenFactory = new ethers.Contract(FACTORY_ADDRESS, TokenFactory.abi, provider);

// Serve the frontend at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Routes

// 1. Create Token
app.post('/api/tokens/create', async (req, res) => {
    try {
        const { name, symbol, initialSupply, decimals, icon, description } = req.body;
        
        if (!name || !symbol || !initialSupply) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Use the private key from environment variables
        const factoryWithSigner = tokenFactory.connect(wallet);

        console.log(`Creating token with wallet: ${wallet.address}`);
        console.log(`🔑 Using private key: ${formattedPrivateKey.substring(0, 10)}...`);

        // Check balance first
        const balance = await provider.getBalance(wallet.address);
        const celoBalance = ethers.formatEther(balance);
        console.log(`💰 Wallet balance: ${celoBalance} CELO`);

        if (parseFloat(celoBalance) < 0.1) {
            return res.status(400).json({ 
                error: `Insufficient CELO balance. Current: ${celoBalance} CELO. Need at least 0.1 CELO for gas fees.` 
            });
        }

        // Estimate gas first
        console.log("⛽ Estimating gas...");
        const gasEstimate = await factoryWithSigner.createToken.estimateGas(
            name,
            symbol,
            initialSupply,
            decimals || 18,
            icon || '',
            description || ''
        );
        
        console.log(`⛽ Estimated gas: ${gasEstimate.toString()}`);
        
        // Add 20% buffer to gas estimate
        const gasLimit = gasEstimate * 120n / 100n;
        console.log(`⛽ Gas limit with buffer: ${gasLimit.toString()}`);

        // Use much higher gas pricing for faster mainnet transactions
        const feeData = await provider.getFeeData();
        const baseMaxFeePerGas = feeData.maxFeePerGas || feeData.gasPrice || 20000000000n; // 20 gwei base
        const baseMaxPriorityFeePerGas = 1000000000n; // 1 gwei base priority fee
        
        // Use 4x the gas fees for maximum speed
        const maxFeePerGas = baseMaxFeePerGas * 4n; // 4x the max fee
        const maxPriorityFeePerGas = baseMaxPriorityFeePerGas * 4n; // 4x the priority fee
        
        console.log(`⛽ Base max fee per gas: ${baseMaxFeePerGas.toString()}`);
        console.log(`⛽ 4x max fee per gas: ${maxFeePerGas.toString()}`);
        console.log(`⛽ Base max priority fee per gas: ${baseMaxPriorityFeePerGas.toString()}`);
        console.log(`⛽ 4x max priority fee per gas: ${maxPriorityFeePerGas.toString()}`);

        const tx = await factoryWithSigner.createToken(
            name,
            symbol,
            initialSupply,
            decimals || 18,
            icon || '',
            description || '',
            {
                gasLimit: gasLimit,
                maxFeePerGas: maxFeePerGas,
                maxPriorityFeePerGas: maxPriorityFeePerGas
            }
        );

        const receipt = await tx.wait();
        
        // Find the TokenCreated event
        let tokenAddress = null;
        let eventData = null;
        
        console.log(`🔍 Parsing transaction receipt for TokenCreated event...`);
        console.log(`📊 Number of logs: ${receipt.logs.length}`);
        
        // Method 1: Try to parse logs directly
        for (let i = 0; i < receipt.logs.length; i++) {
            const log = receipt.logs[i];
            console.log(`📝 Log ${i}: address=${log.address}, topics=${log.topics.length}`);
            
            try {
                const parsedLog = tokenFactory.interface.parseLog(log);
                if (parsedLog && parsedLog.name === 'TokenCreated') {
                    tokenAddress = parsedLog.args.tokenAddress || parsedLog.args[0];
                    eventData = parsedLog.args;
                    console.log(`✅ Found TokenCreated event in logs: ${tokenAddress}`);
                    console.log(`📋 Event args:`, parsedLog.args);
                    break;
                }
            } catch (e) {
                // Skip logs that can't be parsed
                continue;
            }
        }

        // Method 2: If not found in logs, query for events
        if (!tokenAddress) {
            try {
                console.log(`🔍 Querying for TokenCreated events in block ${receipt.blockNumber}...`);
                const events = await tokenFactory.queryFilter(
                    tokenFactory.filters.TokenCreated(),
                    receipt.blockNumber,
                    receipt.blockNumber
                );
                
                if (events.length > 0) {
                    const event = events[0];
                    tokenAddress = event.args.tokenAddress || event.args[0];
                    eventData = event.args;
                    console.log(`✅ Found TokenCreated event via query: ${tokenAddress}`);
                    console.log(`📋 Event args:`, event.args);
                } else {
                    console.log(`❌ No TokenCreated events found in block ${receipt.blockNumber}`);
                }
            } catch (e) {
                console.log(`⚠️ Error querying events: ${e.message}`);
            }
        }

        // Method 3: If still not found, try to get from transaction logs using ethers v6 format
        if (!tokenAddress) {
            try {
                console.log(`🔍 Trying alternative event parsing...`);
                for (const log of receipt.logs) {
                    // Check if this log is from our factory contract
                    if (log.address.toLowerCase() === FACTORY_ADDRESS.toLowerCase()) {
                        try {
                            // Try to decode the log data
                            const decodedLog = tokenFactory.interface.parseLog({
                                topics: log.topics,
                                data: log.data
                            });
                            
                            if (decodedLog && decodedLog.name === 'TokenCreated') {
                                tokenAddress = decodedLog.args.tokenAddress || decodedLog.args[0];
                                console.log(`✅ Found TokenCreated event via alternative parsing: ${tokenAddress}`);
                                break;
                            }
                        } catch (e) {
                            continue;
                        }
                    }
                }
            } catch (e) {
                console.log(`⚠️ Error in alternative parsing: ${e.message}`);
            }
        }

        // Method 4: Last resort - try to get from the transaction directly
        if (!tokenAddress) {
            try {
                console.log(`🔍 Trying to get token address from transaction...`);
                // Get the transaction details
                const txDetails = await provider.getTransaction(tx.hash);
                if (txDetails && txDetails.to === FACTORY_ADDRESS) {
                    // This is a factory transaction, let's try to decode the input data
                    const decodedData = tokenFactory.interface.parseTransaction({ data: txDetails.data });
                    if (decodedData && decodedData.name === 'createToken') {
                        console.log(`📝 Transaction decoded successfully`);
                    }
                }
            } catch (e) {
                console.log(`⚠️ Error getting transaction details: ${e.message}`);
            }
        }

        // Method 5: If still not found, try to get the latest token from the factory
        if (!tokenAddress) {
            try {
                console.log(`🔍 Trying to get latest token from factory...`);
                const tokenCount = await tokenFactory.getTokenCount();
                if (tokenCount > 0) {
                    // Get the latest token info
                    const allTokens = await tokenFactory.getAllTokens();
                    if (allTokens.length > 0) {
                        const latestToken = allTokens[allTokens.length - 1];
                        tokenAddress = latestToken.tokenAddress;
                        console.log(`✅ Found latest token from factory: ${tokenAddress}`);
                    }
                }
            } catch (e) {
                console.log(`⚠️ Error getting latest token: ${e.message}`);
            }
        }

        if (!tokenAddress) {
            console.log(`❌ Could not extract token address from transaction`);
            console.log(`📄 Transaction hash: ${tx.hash}`);
            console.log(`📊 Logs count: ${receipt.logs.length}`);
            
            // Log all logs for debugging
            receipt.logs.forEach((log, i) => {
                console.log(`📝 Log ${i}: address=${log.address}, topics=${log.topics.join(', ')}`);
            });
        } else {
            console.log(`🎉 Successfully extracted token address: ${tokenAddress}`);
        }

        res.json({
            success: true,
            tokenAddress: tokenAddress || 'Unknown',
            name: name,
            symbol: symbol,
            totalSupply: (initialSupply * Math.pow(10, decimals || 18)).toString(),
            creator: wallet.address,
            transactionHash: tx.hash
        });

    } catch (error) {
        console.error('Error creating token:', error);
        res.status(500).json({ error: error.message });
    }
});

// 2. Mint Tokens
app.post('/api/tokens/mint', async (req, res) => {
    try {
        const { tokenAddress, to, amount } = req.body;
        
        if (!tokenAddress || !to || !amount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Use the wallet instance from environment variables
        const factoryWithSigner = tokenFactory.connect(wallet);

        const tx = await factoryWithSigner.mintToken(tokenAddress, to, amount);
        await tx.wait();

        res.json({
            success: true,
            transactionHash: tx.hash,
            message: `Minted ${amount} tokens to ${to}`
        });

    } catch (error) {
        console.error('Error minting tokens:', error);
        res.status(500).json({ error: error.message });
    }
});

// 3. Burn Tokens
app.post('/api/tokens/burn', async (req, res) => {
    try {
        const { tokenAddress, amount } = req.body;
        
        if (!tokenAddress || !amount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Use the wallet instance from environment variables
        const factoryWithSigner = tokenFactory.connect(wallet);

        const tx = await factoryWithSigner.burnToken(tokenAddress, amount);
        await tx.wait();

        res.json({
            success: true,
            transactionHash: tx.hash,
            message: `Burned ${amount} tokens`
        });

    } catch (error) {
        console.error('Error burning tokens:', error);
        res.status(500).json({ error: error.message });
    }
});

// 4. Update Token Metadata
app.put('/api/tokens/metadata', async (req, res) => {
    try {
        const { tokenAddress, icon, description } = req.body;
        
        if (!tokenAddress) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Use the wallet instance from environment variables
        const factoryWithSigner = tokenFactory.connect(wallet);

        const tx = await factoryWithSigner.updateTokenMetadata(tokenAddress, icon || '', description || '');
        await tx.wait();

        res.json({
            success: true,
            transactionHash: tx.hash,
            message: 'Token metadata updated successfully'
        });

    } catch (error) {
        console.error('Error updating metadata:', error);
        res.status(500).json({ error: error.message });
    }
});

// 5. Get All Tokens
app.get('/api/tokens', async (req, res) => {
    try {
        const allTokens = await tokenFactory.getAllTokens();
        
        // Handle empty response
        if (!allTokens || allTokens.length === 0) {
            return res.json({
                success: true,
                tokens: []
            });
        }

        res.json({
            success: true,
            tokens: allTokens
        });

    } catch (error) {
        console.error('Error getting tokens:', error);
        // Return empty array if contract call fails
        res.json({
            success: true,
            tokens: []
        });
    }
});

// 6. Get User Tokens
app.get('/api/tokens/user/:address', async (req, res) => {
    try {
        const { address } = req.params;
        const userTokens = await tokenFactory.getUserTokens(address);
        
        // Handle empty response
        if (!userTokens || userTokens.length === 0) {
            return res.json({
                success: true,
                tokens: []
            });
        }

        res.json({
            success: true,
            tokens: userTokens
        });

    } catch (error) {
        console.error('Error getting user tokens:', error);
        // Return empty array if contract call fails
        res.json({
            success: true,
            tokens: []
        });
    }
});

// 7. Get Token Info
app.get('/api/tokens/:address', async (req, res) => {
    try {
        const { address } = req.params;
        const tokenInfo = await tokenFactory.getTokenInfo(address);
        
        if (!tokenInfo || !tokenInfo.tokenAddress || tokenInfo.tokenAddress === ethers.ZeroAddress) {
            return res.status(404).json({ error: 'Token not found' });
        }

        res.json({
            success: true,
            token: tokenInfo
        });

    } catch (error) {
        console.error('Error getting token info:', error);
        res.status(500).json({ error: error.message });
    }
});

// 8. Get Token Count
app.get('/api/tokens/count', async (req, res) => {
    try {
        const count = await tokenFactory.getTokenCount();
        res.json({
            success: true,
            count: count ? count.toString() : '0'
        });

    } catch (error) {
        console.error('Error getting token count:', error);
        res.json({
            success: true,
            count: '0'
        });
    }
});

// 9. Transfer Tokens
app.post('/api/tokens/transfer', async (req, res) => {
    try {
        const { tokenAddress, from, to, amount, privateKey } = req.body;
        
        if (!tokenAddress || !to || !amount) {
            return res.status(400).json({ error: 'Missing required fields: tokenAddress, to, amount' });
        }

        // Use provided private key or default wallet
        let transferWallet = wallet;
        if (privateKey) {
            const formattedPrivateKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
            transferWallet = new ethers.Wallet(formattedPrivateKey, provider);
        }

        // Get the token contract
        const tokenContract = new ethers.Contract(tokenAddress, [
            'function transfer(address to, uint256 amount) external returns (bool)',
            'function balanceOf(address account) external view returns (uint256)',
            'function decimals() external view returns (uint8)',
            'function name() external view returns (string)',
            'function symbol() external view returns (string)'
        ], provider);

        // Check if the token exists and is a factory token
        try {
            await tokenFactory.getTokenInfo(tokenAddress);
        } catch (error) {
            return res.status(400).json({ error: 'Token not found or not a factory token' });
        }

        // Check balance
        const balance = await tokenContract.balanceOf(transferWallet.address);
        if (balance < amount) {
            return res.status(400).json({ 
                error: `Insufficient token balance. Current: ${balance.toString()}, Required: ${amount}` 
            });
        }

        // Create contract with signer
        const tokenWithSigner = tokenContract.connect(transferWallet);

        console.log(`🔄 Transferring ${amount} tokens from ${transferWallet.address} to ${to}`);
        console.log(`🔑 Using wallet: ${transferWallet.address}`);

        // Estimate gas
        const gasEstimate = await tokenWithSigner.transfer.estimateGas(to, amount);
        const gasLimit = gasEstimate * 120n / 100n; // 20% buffer

        // Execute transfer
        const tx = await tokenWithSigner.transfer(to, amount, { gasLimit });
        await tx.wait();

        res.json({
            success: true,
            transactionHash: tx.hash,
            from: transferWallet.address,
            to: to,
            amount: amount.toString(),
            message: `Successfully transferred ${amount} tokens to ${to}`
        });

    } catch (error) {
        console.error('Error transferring tokens:', error);
        res.status(500).json({ error: error.message });
    }
});

// 10. Batch Transfer Tokens
app.post('/api/tokens/batch-transfer', async (req, res) => {
    try {
        const { tokenAddress, transfers, privateKey } = req.body;
        
        if (!tokenAddress || !transfers || !Array.isArray(transfers) || transfers.length === 0) {
            return res.status(400).json({ error: 'Missing required fields: tokenAddress, transfers (array)' });
        }

        // Use provided private key or default wallet
        let transferWallet = wallet;
        if (privateKey) {
            const formattedPrivateKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
            transferWallet = new ethers.Wallet(formattedPrivateKey, provider);
        }

        // Get the token contract
        const tokenContract = new ethers.Contract(tokenAddress, [
            'function transfer(address to, uint256 amount) external returns (bool)',
            'function balanceOf(address account) external view returns (uint256)'
        ], provider);

        // Check if the token exists
        try {
            await tokenFactory.getTokenInfo(tokenAddress);
        } catch (error) {
            return res.status(400).json({ error: 'Token not found or not a factory token' });
        }

        // Check total balance needed
        const totalAmount = transfers.reduce((sum, transfer) => sum + BigInt(transfer.amount), 0n);
        const balance = await tokenContract.balanceOf(transferWallet.address);
        
        if (balance < totalAmount) {
            return res.status(400).json({ 
                error: `Insufficient token balance. Current: ${balance.toString()}, Required: ${totalAmount.toString()}` 
            });
        }

        const tokenWithSigner = tokenContract.connect(transferWallet);
        const results = [];

        console.log(`🔄 Batch transferring ${transfers.length} transfers from ${transferWallet.address}`);

        // Execute transfers
        for (const transfer of transfers) {
            try {
                const tx = await tokenWithSigner.transfer(transfer.to, transfer.amount);
                await tx.wait();
                
                results.push({
                    to: transfer.to,
                    amount: transfer.amount,
                    success: true,
                    transactionHash: tx.hash
                });
            } catch (error) {
                results.push({
                    to: transfer.to,
                    amount: transfer.amount,
                    success: false,
                    error: error.message
                });
            }
        }

        const successfulTransfers = results.filter(r => r.success).length;
        const failedTransfers = results.filter(r => !r.success).length;

        res.json({
            success: true,
            totalTransfers: transfers.length,
            successfulTransfers,
            failedTransfers,
            results,
            message: `Batch transfer completed. ${successfulTransfers} successful, ${failedTransfers} failed`
        });

    } catch (error) {
        console.error('Error in batch transfer:', error);
        res.status(500).json({ error: error.message });
    }
});

// 11. Get Token Balance
app.get('/api/tokens/:tokenAddress/balance/:address', async (req, res) => {
    try {
        const { tokenAddress, address } = req.params;
        
        if (!ethers.isAddress(tokenAddress) || !ethers.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid address format' });
        }

        // Get the token contract
        const tokenContract = new ethers.Contract(tokenAddress, [
            'function balanceOf(address account) external view returns (uint256)',
            'function decimals() external view returns (uint8)',
            'function name() external view returns (string)',
            'function symbol() external view returns (string)'
        ], provider);

        // Check if the token exists
        try {
            await tokenFactory.getTokenInfo(tokenAddress);
        } catch (error) {
            return res.status(400).json({ error: 'Token not found or not a factory token' });
        }

        const balance = await tokenContract.balanceOf(address);
        const decimals = await tokenContract.decimals();
        const name = await tokenContract.name();
        const symbol = await tokenContract.symbol();

        res.json({
            success: true,
            tokenAddress,
            address,
            balance: balance.toString(),
            formattedBalance: ethers.formatUnits(balance, decimals),
            decimals: decimals.toString(),
            name,
            symbol
        });

    } catch (error) {
        console.error('Error getting token balance:', error);
        res.status(500).json({ error: error.message });
    }
});

// 12. Get Wallet Info
app.get('/api/wallet/info', async (req, res) => {
    try {
        const balance = await provider.getBalance(wallet.address);
        const celoBalance = ethers.formatEther(balance);

        res.json({
            success: true,
            address: wallet.address,
            celoBalance,
            network: 'Alfajores Testnet',
            factoryAddress: FACTORY_ADDRESS
        });

    } catch (error) {
        console.error('Error getting wallet info:', error);
        res.status(500).json({ error: error.message });
    }
});

// 13. Get Wallet Token Balances
app.get('/api/wallet/tokens/:address', async (req, res) => {
    try {
        const { address } = req.params;
        
        if (!ethers.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid address format' });
        }

        // Get all tokens from factory
        const allTokens = await tokenFactory.getAllTokens();
        const tokenBalances = [];

        for (const tokenInfo of allTokens) {
            try {
                const tokenContract = new ethers.Contract(tokenInfo.tokenAddress, [
                    'function balanceOf(address account) external view returns (uint256)',
                    'function decimals() external view returns (uint8)'
                ], provider);

                const balance = await tokenContract.balanceOf(address);
                const decimals = await tokenContract.decimals();

                if (balance > 0n) {
                    tokenBalances.push({
                        tokenAddress: tokenInfo.tokenAddress,
                        name: tokenInfo.name,
                        symbol: tokenInfo.symbol,
                        balance: balance.toString(),
                        formattedBalance: ethers.formatUnits(balance, decimals),
                        decimals: decimals.toString(),
                        icon: tokenInfo.icon,
                        description: tokenInfo.description
                    });
                }
            } catch (error) {
                console.error(`Error getting balance for token ${tokenInfo.tokenAddress}:`, error);
            }
        }

        res.json({
            success: true,
            address,
            tokenCount: tokenBalances.length,
            tokens: tokenBalances
        });

    } catch (error) {
        console.error('Error getting wallet token balances:', error);
        res.status(500).json({ error: error.message });
    }
});

// 14. Sign Transaction (for external signing)
app.post('/api/transaction/sign', async (req, res) => {
    try {
        const { to, data, value = '0', gasLimit, privateKey } = req.body;
        
        if (!to || !data) {
            return res.status(400).json({ error: 'Missing required fields: to, data' });
        }

        // Use provided private key or default wallet
        let signingWallet = wallet;
        if (privateKey) {
            const formattedPrivateKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
            signingWallet = new ethers.Wallet(formattedPrivateKey, provider);
        }

        // Create transaction object
        const transaction = {
            to: to,
            data: data,
            value: value ? ethers.parseEther(value) : 0n,
            gasLimit: gasLimit || 21000n,
            nonce: await provider.getTransactionCount(signingWallet.address),
            chainId: await provider.getNetwork().then(net => net.chainId)
        };

        // Get fee data
        const feeData = await provider.getFeeData();
        transaction.maxFeePerGas = feeData.maxFeePerGas || feeData.gasPrice || 20000000000n;
        transaction.maxPriorityFeePerGas = feeData.maxPriorityFeePerGas || 1000000000n;

        // Sign the transaction
        const signedTx = await signingWallet.signTransaction(transaction);

        res.json({
            success: true,
            signedTransaction: signedTx,
            transactionHash: ethers.keccak256(signedTx),
            from: signingWallet.address,
            to: to,
            value: value,
            gasLimit: gasLimit || 21000n
        });

    } catch (error) {
        console.error('Error signing transaction:', error);
        res.status(500).json({ error: error.message });
    }
});

// 15. Execute Signed Transaction
app.post('/api/transaction/execute', async (req, res) => {
    try {
        const { signedTransaction } = req.body;
        
        if (!signedTransaction) {
            return res.status(400).json({ error: 'Missing required field: signedTransaction' });
        }

        // Send the signed transaction
        const tx = await provider.broadcastTransaction(signedTransaction);
        const receipt = await tx.wait();

        res.json({
            success: true,
            transactionHash: tx.hash,
            blockNumber: receipt.blockNumber,
            gasUsed: receipt.gasUsed.toString(),
            effectiveGasPrice: receipt.effectiveGasPrice.toString(),
            status: receipt.status === 1 ? 'success' : 'failed'
        });

    } catch (error) {
        console.error('Error executing transaction:', error);
        res.status(500).json({ error: error.message });
    }
});

// 16. List Tokens from Issuing Wallet (your 0x1f... address)
app.get('/api/wallet/issued-tokens', async (req, res) => {
    try {
        console.log(`🔍 Getting tokens issued by wallet: ${wallet.address}`);
        
        // Get all tokens from the factory
        const allTokens = await tokenFactory.getAllTokens();
        console.log(`📊 Total tokens in factory: ${allTokens.length}`);
        
        const issuedTokens = [];
        
        for (const tokenInfo of allTokens) {
            try {
                // Extract info from the TokenInfo struct
                const tokenAddress = tokenInfo.tokenAddress;
                const name = tokenInfo.name;
                const symbol = tokenInfo.symbol;
                const decimals = tokenInfo.decimals;
                const totalSupply = tokenInfo.totalSupply;
                const icon = tokenInfo.icon;
                const description = tokenInfo.description;
                
                // Get token contract for balance checking
                const tokenContract = new ethers.Contract(tokenAddress, [
                    'function balanceOf(address) view returns (uint256)'
                ], provider);
                
                // Check if this wallet has any balance of this token
                const balance = await tokenContract.balanceOf(wallet.address);
                
                issuedTokens.push({
                    tokenAddress: tokenAddress,
                    name: name,
                    symbol: symbol,
                    decimals: decimals.toString(),
                    totalSupply: totalSupply.toString(),
                    balance: balance.toString(),
                    icon: icon,
                    description: description,
                    formattedBalance: ethers.formatUnits(balance, decimals),
                    formattedTotalSupply: ethers.formatUnits(totalSupply, decimals)
                });
                
            } catch (tokenError) {
                console.warn(`⚠️ Error getting details for token ${tokenInfo.tokenAddress}:`, tokenError.message);
                // Still include the token with basic info
                issuedTokens.push({
                    tokenAddress: tokenInfo.tokenAddress,
                    name: tokenInfo.name || 'Unknown',
                    symbol: tokenInfo.symbol || 'UNK',
                    decimals: tokenInfo.decimals ? tokenInfo.decimals.toString() : '18',
                    totalSupply: tokenInfo.totalSupply ? tokenInfo.totalSupply.toString() : '0',
                    balance: '0',
                    icon: tokenInfo.icon || '',
                    description: tokenInfo.description || '',
                    formattedBalance: '0',
                    formattedTotalSupply: '0',
                    error: tokenError.message
                });
            }
        }
        
        res.json({
            success: true,
            walletAddress: wallet.address,
            totalTokens: issuedTokens.length,
            tokens: issuedTokens
        });

    } catch (error) {
        console.error('Error getting issued tokens:', error);
        res.status(500).json({ error: error.message });
    }
});

// 17. Check Transaction Status by Transaction ID
app.get('/api/transaction/:txHash/status', async (req, res) => {
    try {
        const { txHash } = req.params;
        
        if (!txHash || !/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
            return res.status(400).json({ error: 'Invalid transaction hash format' });
        }
        
        console.log(`🔍 Checking transaction status for: ${txHash}`);
        
        // Get transaction details
        const tx = await provider.getTransaction(txHash);
        if (!tx) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        
        // Get transaction receipt
        const receipt = await provider.getTransactionReceipt(txHash);
        
        // Get current block number for confirmation count
        const currentBlock = await provider.getBlockNumber();
        
        let status = 'pending';
        let confirmations = 0;
        let isConfirmed = false;
        
        if (receipt) {
            confirmations = currentBlock - receipt.blockNumber + 1;
            isConfirmed = confirmations > 0;
            status = receipt.status === 1 ? 'confirmed' : 'failed';
        }
        
        // Parse logs for token events (creation and transfers)
        let tokenEvents = [];
        let tokenTransfers = [];
        
        if (receipt && receipt.logs.length > 0) {
            try {
                const factoryInterface = new ethers.Interface(TokenFactory.abi);
                
                // Standard ERC20 Transfer event signature
                const transferEventSignature = 'Transfer(address,address,uint256)';
                const transferTopic = ethers.keccak256(ethers.toUtf8Bytes(transferEventSignature));
                
                for (const log of receipt.logs) {
                    try {
                        // Check if it's a TokenCreated event from our factory
                        if (log.topics[0] && log.topics[0] === ethers.keccak256(ethers.toUtf8Bytes('TokenCreated(address,string,string,uint256,address)'))) {
                            const parsedLog = factoryInterface.parseLog(log);
                            if (parsedLog && parsedLog.name === 'TokenCreated') {
                                tokenEvents.push({
                                    event: 'TokenCreated',
                                    tokenAddress: parsedLog.args.tokenAddress,
                                    name: parsedLog.args.name,
                                    symbol: parsedLog.args.symbol
                                });
                            }
                        }
                        // Check if it's a standard ERC20 Transfer event
                        else if (log.topics[0] && log.topics[0] === transferTopic) {
                            // Parse Transfer event manually
                            const from = ethers.getAddress(log.topics[1].slice(26)); // Remove padding
                            const to = ethers.getAddress(log.topics[2].slice(26)); // Remove padding
                            const amount = ethers.getBigInt(log.data);
                            
                            // Get token details if it's from our factory
                            let tokenName = 'Unknown Token';
                            let tokenSymbol = 'UNK';
                            let tokenDecimals = 18;
                            
                            try {
                                const tokenContract = new ethers.Contract(log.address, [
                                    'function name() view returns (string)',
                                    'function symbol() view returns (string)',
                                    'function decimals() view returns (uint8)'
                                ], provider);
                                
                                const [name, symbol, decimals] = await Promise.all([
                                    tokenContract.name().catch(() => 'Unknown Token'),
                                    tokenContract.symbol().catch(() => 'UNK'),
                                    tokenContract.decimals().catch(() => 18)
                                ]);
                                
                                tokenName = name;
                                tokenSymbol = symbol;
                                tokenDecimals = decimals;
                            } catch (tokenError) {
                                // Use default values if we can't get token info
                            }
                            
                            const formattedAmount = ethers.formatUnits(amount, tokenDecimals);
                            
                            tokenTransfers.push({
                                event: 'Transfer',
                                tokenAddress: log.address,
                                tokenName: tokenName,
                                tokenSymbol: tokenSymbol,
                                tokenDecimals: tokenDecimals,
                                from: from,
                                to: to,
                                amount: amount.toString(),
                                formattedAmount: formattedAmount,
                                // Note: USD value would require price oracle integration
                                usdValue: 'Price data not available'
                            });
                        }
                    } catch (parseError) {
                        // Skip logs that can't be parsed
                        console.warn('Could not parse log:', parseError.message);
                    }
                }
            } catch (parseError) {
                console.warn('Could not parse factory logs:', parseError.message);
            }
        }
        
        // Safe conversion function
        const safeToString = (value, defaultValue = '0') => {
            try {
                if (value === null || value === undefined) return defaultValue;
                if (typeof value === 'string') return value;
                if (typeof value === 'number') return value.toString();
                if (typeof value === 'bigint') return value.toString();
                if (typeof value === 'object' && value.toString) return value.toString();
                return defaultValue;
            } catch (e) {
                return defaultValue;
            }
        };

        // Ensure all values are JSON-serializable
        // Your collection account address
        const COLLECTION_ACCOUNT = '0x1f56039e150bbDa48A3cFde28e9d39B1986b6FA2';
        
        // Check if transaction involves your collection account
        const isIncomingToCollection = tx.to && tx.to.toLowerCase() === COLLECTION_ACCOUNT.toLowerCase();
        const isOutgoingFromCollection = tx.from && tx.from.toLowerCase() === COLLECTION_ACCOUNT.toLowerCase();
        const involvesCollection = isIncomingToCollection || isOutgoingFromCollection;
        
        // Determine transaction type and amount for your collection account
        let transactionType = 'Unknown';
        let currencySymbol = 'CELO';
        let currencyAmount = '0';
        let formattedAmount = '0';
        let collectionImpact = 'none';
        
        if (involvesCollection) {
            if (isIncomingToCollection) {
                if (tx.data && tx.data !== '0x') {
                    // Smart contract transaction to your account
                    if (tokenEvents.length > 0) {
                        transactionType = 'Token Creation to Collection';
                        currencySymbol = tokenEvents[0].symbol || 'TOKEN';
                        collectionImpact = 'incoming';
                    } else if (tokenTransfers.length > 0) {
                        transactionType = 'Token Transfer to Collection';
                        currencySymbol = tokenTransfers[0].tokenSymbol || 'TOKEN';
                        currencyAmount = tokenTransfers[0].amount || '0';
                        formattedAmount = tokenTransfers[0].formattedAmount || '0';
                        collectionImpact = 'incoming';
                    } else {
                        transactionType = 'Smart Contract Call to Collection';
                        currencySymbol = 'CELO';
                        collectionImpact = 'incoming';
                    }
                } else if (tx.value && tx.value > 0n) {
                    // CELO transfer to your account
                    transactionType = 'CELO Received by Collection';
                    currencySymbol = 'CELO';
                    currencyAmount = safeToString(tx.value, '0');
                    formattedAmount = ethers.formatEther(tx.value);
                    collectionImpact = 'incoming';
                }
            } else if (isOutgoingFromCollection) {
                if (tx.data && tx.data !== '0x') {
                    // Smart contract transaction from your account
                    if (tokenTransfers.length > 0) {
                        transactionType = 'Token Transfer from Collection';
                        currencySymbol = tokenTransfers[0].tokenSymbol || 'TOKEN';
                        currencyAmount = tokenTransfers[0].amount || '0';
                        formattedAmount = tokenTransfers[0].formattedAmount || '0';
                        collectionImpact = 'outgoing';
                    } else {
                        transactionType = 'Smart Contract Call from Collection';
                        currencySymbol = 'CELO';
                        collectionImpact = 'outgoing';
                    }
                } else if (tx.value && tx.value > 0n) {
                    // CELO transfer from your account
                    transactionType = 'CELO Sent from Collection';
                    currencySymbol = 'CELO';
                    currencyAmount = safeToString(tx.value, '0');
                    formattedAmount = ethers.formatEther(tx.value);
                    collectionImpact = 'outgoing';
                }
            }
        } else {
            // Transaction doesn't involve your collection account
            transactionType = 'External Transaction';
            collectionImpact = 'none';
        }
        
        // Function to recursively convert BigInt values to strings
        const convertBigIntsToStrings = (obj) => {
            if (obj === null || obj === undefined) return obj;
            if (typeof obj === 'bigint') return obj.toString();
            if (typeof obj === 'object') {
                if (Array.isArray(obj)) {
                    return obj.map(convertBigIntsToStrings);
                } else {
                    const newObj = {};
                    for (const [key, value] of Object.entries(obj)) {
                        newObj[key] = convertBigIntsToStrings(value);
                    }
                    return newObj;
                }
            }
            return obj;
        };

        const response = {
            success: true,
            transactionHash: txHash,
            from: tx.from || null,
            to: tx.to || null,
            value: safeToString(tx.value, '0'),
            gasLimit: safeToString(tx.gasLimit, '0'),
            gasPrice: tx.gasPrice ? safeToString(tx.gasPrice) : null,
            maxFeePerGas: tx.maxFeePerGas ? safeToString(tx.maxFeePerGas) : null,
            maxPriorityFeePerGas: tx.maxPriorityFeePerGas ? safeToString(tx.maxPriorityFeePerGas) : null,
            nonce: typeof tx.nonce === 'bigint' ? tx.nonce.toString() : (tx.nonce || 0),
            data: tx.data || '0x',
            chainId: typeof tx.chainId === 'bigint' ? tx.chainId.toString() : (tx.chainId || null),
            status: status,
            isConfirmed: isConfirmed,
            confirmations: confirmations,
            blockNumber: receipt ? (typeof receipt.blockNumber === 'bigint' ? receipt.blockNumber.toString() : receipt.blockNumber) : null,
            gasUsed: receipt && receipt.gasUsed ? safeToString(receipt.gasUsed) : null,
            effectiveGasPrice: receipt && receipt.effectiveGasPrice ? safeToString(receipt.effectiveGasPrice) : null,
            cumulativeGasUsed: receipt && receipt.cumulativeGasUsed ? safeToString(receipt.cumulativeGasUsed) : null,
            // Enhanced transaction information for your collection account
            transactionType: transactionType,
            currencySymbol: currencySymbol,
            currencyAmount: currencyAmount,
            formattedAmount: formattedAmount,
            collectionImpact: collectionImpact,
            involvesCollectionAccount: involvesCollection,
            // Token events and transfers
            tokenEvents: tokenEvents.map(event => ({
                event: event.event,
                tokenAddress: event.tokenAddress,
                name: event.name,
                symbol: event.symbol
            })),
            tokenTransfers: tokenTransfers,
            timestamp: new Date().toISOString()
        };

        // Convert any remaining BigInt values to strings
        const safeResponse = convertBigIntsToStrings(response);
        
        // Check if transaction involves your collection account
        if (!involvesCollection) {
            // Return 404 with message that transaction is not to your collection
            return res.status(404).json({
                success: false,
                error: 'Transaction not related to your collection account',
                message: 'This transaction does not involve the address 0x1f56039e150bbDa48A3cFde28e9d39B1986b6FA2',
                transactionHash: txHash,
                status: 'external',
                timestamp: new Date().toISOString()
            });
        }
        
        // Return 200 only for transactions involving your collection
        res.json(safeResponse);

    } catch (error) {
        console.error('Error checking transaction status:', error);
        res.status(500).json({ error: error.message });
    }
});

// 18. List Total Assets Owned by an Address
app.get('/api/wallet/:address/assets', async (req, res) => {
    try {
        const { address } = req.params;
        
        if (!address || !ethers.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid address format' });
        }
        
        console.log(`🔍 Getting total assets for address: ${address}`);
        
        // Get CELO balance
        const celoBalance = await provider.getBalance(address);
        const celoBalanceFormatted = ethers.formatEther(celoBalance);
        
        // Get all tokens from the factory
        const allTokens = await tokenFactory.getAllTokens();
        console.log(`📊 Checking ${allTokens.length} tokens for address: ${address}`);
        
        const tokenAssets = [];
        let totalTokenValue = 0n;
        
        for (const tokenInfo of allTokens) {
            try {
                // Extract info from the TokenInfo struct
                const tokenAddress = tokenInfo.tokenAddress;
                const name = tokenInfo.name;
                const symbol = tokenInfo.symbol;
                const decimals = tokenInfo.decimals;
                const icon = tokenInfo.icon;
                const description = tokenInfo.description;
                
                // Get token contract for balance checking
                const tokenContract = new ethers.Contract(tokenAddress, [
                    'function balanceOf(address) view returns (uint256)'
                ], provider);
                
                // Get balance for the specified address
                const balance = await tokenContract.balanceOf(address);
                
                if (balance > 0n) {
                    const formattedBalance = ethers.formatUnits(balance, decimals);
                    tokenAssets.push({
                        tokenAddress: tokenAddress,
                        name: name,
                        symbol: symbol,
                        decimals: decimals.toString(),
                        balance: balance.toString(),
                        formattedBalance: formattedBalance,
                        icon: icon,
                        description: description
                    });
                    
                    // Add to total (assuming 1:1 value for now - in real app you'd get prices)
                    totalTokenValue += balance;
                }
                
            } catch (tokenError) {
                console.warn(`⚠️ Error getting details for token ${tokenInfo.tokenAddress}:`, tokenError.message);
            }
        }
        
        // Calculate total assets (CELO + tokens)
        const totalAssets = celoBalance + totalTokenValue;
        
        const response = {
            success: true,
            address: address,
            celoBalance: celoBalance.toString(),
            celoBalanceFormatted: celoBalanceFormatted,
            tokenCount: tokenAssets.length,
            tokens: tokenAssets,
            totalTokenValue: totalTokenValue.toString(),
            totalAssets: totalAssets.toString(),
            totalAssetsFormatted: ethers.formatEther(totalAssets),
            timestamp: new Date().toISOString()
        };
        
        res.json(response);

    } catch (error) {
        console.error('Error getting wallet assets:', error);
        res.status(500).json({ error: error.message });
    }
});

// 19. Get Token Transfers for an Address
app.get('/api/wallet/:address/transfers', async (req, res) => {
    try {
        const { address } = req.params;
        const { limit = 50, offset = 0 } = req.query;
        
        if (!address || !ethers.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid address format' });
        }
        
        console.log(`🔍 Getting token transfers for address: ${address}`);
        
        // Get all tokens from the factory to check balances
        const allTokens = await tokenFactory.getAllTokens();
        console.log(`📊 Checking ${allTokens.length} tokens for transfers`);
        
        const transfers = [];
        
        for (const tokenInfo of allTokens) {
            try {
                const tokenAddress = tokenInfo.tokenAddress;
                const tokenContract = new ethers.Contract(tokenAddress, [
                    'function balanceOf(address) view returns (uint256)',
                    'function name() view returns (string)',
                    'function symbol() view returns (string)',
                    'function decimals() view returns (uint8)'
                ], provider);
                
                // Get current balance
                const currentBalance = await tokenContract.balanceOf(address);
                
                // Get token details
                const [name, symbol, decimals] = await Promise.all([
                    tokenContract.name().catch(() => 'Unknown Token'),
                    tokenContract.symbol().catch(() => 'UNK'),
                    tokenContract.decimals().catch(() => 18)
                ]);
                
                if (currentBalance > 0n) {
                    const formattedBalance = ethers.formatUnits(currentBalance, decimals);
                    
                    transfers.push({
                        tokenAddress: tokenAddress,
                        tokenName: name,
                        tokenSymbol: symbol,
                        tokenDecimals: decimals.toString(),
                        currentBalance: currentBalance.toString(),
                        formattedBalance: formattedBalance,
                        // Note: For USD values, you'd need to integrate with price oracles
                        estimatedUsdValue: 'Price data not available'
                    });
                }
                
            } catch (tokenError) {
                console.warn(`⚠️ Error getting token info for ${tokenInfo.tokenAddress}:`, tokenError.message);
            }
        }
        
        // Apply pagination
        const paginatedTransfers = transfers.slice(offset, offset + parseInt(limit));
        
        res.json({
            success: true,
            address: address,
            totalTransfers: transfers.length,
            transfers: paginatedTransfers,
            pagination: {
                limit: parseInt(limit),
                offset: parseInt(offset),
                total: transfers.length
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error getting token transfers:', error);
        res.status(500).json({ error: error.message });
    }
});

// 20. Search for Token-Related Transactions
app.get('/api/wallet/:address/token-transactions', async (req, res) => {
    try {
        const { address } = req.params;
        const { limit = 20 } = req.query;
        
        if (!address || !ethers.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid address format' });
        }
        
        console.log(`🔍 Searching for token-related transactions for address: ${address}`);
        
        // Get all tokens from the factory
        const allTokens = await tokenFactory.getAllTokens();
        console.log(`📊 Found ${allTokens.length} tokens to check`);
        
        const tokenTransactions = [];
        
        for (const tokenInfo of allTokens) {
            try {
                const tokenAddress = tokenInfo.tokenAddress;
                const tokenContract = new ethers.Contract(tokenAddress, [
                    'function name() view returns (string)',
                    'function symbol() view returns (string)',
                    'function decimals() view returns (uint8)',
                    'function totalSupply() view returns (uint256)'
                ], provider);
                
                // Get token details
                const [name, symbol, decimals, totalSupply] = await Promise.all([
                    tokenContract.name().catch(() => 'Unknown Token'),
                    tokenContract.symbol().catch(() => 'UNK'),
                    tokenContract.decimals().catch(() => 18),
                    tokenContract.totalSupply().catch(() => 0n)
                ]);
                
                // Check if this address has any balance
                const balance = await tokenContract.balanceOf(address);
                
                if (balance > 0n) {
                    const formattedBalance = ethers.formatUnits(balance, decimals);
                    const formattedTotalSupply = ethers.formatUnits(totalSupply, decimals);
                    
                    tokenTransactions.push({
                        tokenAddress: tokenAddress,
                        tokenName: name,
                        tokenSymbol: symbol,
                        tokenDecimals: decimals.toString(),
                        currentBalance: balance.toString(),
                        formattedBalance: formattedBalance,
                        totalSupply: totalSupply.toString(),
                        formattedTotalSupply: formattedTotalSupply,
                        // Calculate percentage of total supply
                        percentageOfSupply: ((Number(balance) / Number(totalSupply)) * 100).toFixed(2) + '%',
                        // Note: USD value would require price oracle integration
                        estimatedUsdValue: 'Price data not available'
                    });
                }
                
            } catch (tokenError) {
                console.warn(`⚠️ Error getting token info for ${tokenInfo.tokenAddress}:`, tokenError.message);
            }
        }
        
        // Sort by balance (highest first)
        tokenTransactions.sort((a, b) => {
            const balanceA = BigInt(a.currentBalance);
            const balanceB = BigInt(b.currentBalance);
            return balanceB > balanceA ? 1 : balanceB < balanceA ? -1 : 0;
        });
        
        // Apply limit
        const limitedTransactions = tokenTransactions.slice(0, parseInt(limit));
        
        res.json({
            success: true,
            address: address,
            totalTokens: tokenTransactions.length,
            tokens: limitedTransactions,
            summary: {
                totalTokenTypes: tokenTransactions.length,
                totalValue: 'Calculated across all tokens',
                note: 'For USD values, integrate with price oracles like CoinGecko'
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error searching token transactions:', error);
        res.status(500).json({ error: error.message });
    }
});

// 21b. List All Transactions Involving an Address (native + token transfers)
app.get('/api/wallet/:address/transactions', async (req, res) => {
    try {
        const { address } = req.params;
        const { limit = 100, fromBlock, toBlock, include = 'all' } = req.query; // include: all|native|token

        if (!address || !ethers.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid address format' });
        }

        const normalizedAddress = ethers.getAddress(address);

        // Helper: fetch from CeloScan if API key exists
        const CELOSCAN_API_KEY = process.env.CELOSCAN_API_KEY;
        const useCeloScan = Boolean(CELOSCAN_API_KEY);

        const fetchFromCeloScan = async (action) => {
            const url = new URL('https://api.celoscan.io/api');
            url.searchParams.set('module', 'account');
            url.searchParams.set('action', action); // txlist | tokentx
            url.searchParams.set('address', normalizedAddress);
            url.searchParams.set('sort', 'desc');
            if (limit) url.searchParams.set('offset', String(limit));
            if (limit) url.searchParams.set('page', '1');
            url.searchParams.set('apikey', CELOSCAN_API_KEY);

            const response = await fetch(url.toString());
            const body = await response.json().catch(() => ({ status: '0', result: [] }));
            if (!response.ok || body.status === '0') {
                return [];
            }
            return Array.isArray(body.result) ? body.result : [];
        };

        const results = {
            address: normalizedAddress,
            nativeTransactions: [],
            tokenTransfers: [],
            totalCount: 0,
            source: useCeloScan ? 'celoscan' : 'onchain',
            timestamp: new Date().toISOString()
        };

        // Strategy A: CeloScan (preferred when API key available)
        if (useCeloScan) {
            if (include === 'all' || include === 'native') {
                const nativeTxs = await fetchFromCeloScan('txlist');
                results.nativeTransactions = nativeTxs.slice(0, Number(limit));
            }
            if (include === 'all' || include === 'token') {
                const tokenTxs = await fetchFromCeloScan('tokentx');
                results.tokenTransfers = tokenTxs.slice(0, Number(limit));
            }
        } else {
            // Strategy B: On-chain fallback (limited): scan Transfer logs for factory tokens
            const currentBlock = await provider.getBlockNumber();
            const defaultRange = 50_000; // safety range
            const fromBlk = fromBlock ? Number(fromBlock) : Math.max(0, Number(currentBlock) - defaultRange);
            const toBlk = toBlock ? Number(toBlock) : Number(currentBlock);

            if (include === 'all' || include === 'token') {
                try {
                    const allTokens = await tokenFactory.getAllTokens();
                    const transferTopic = ethers.keccak256(ethers.toUtf8Bytes('Transfer(address,address,uint256)'));
                    const addressTopic = (addr) => '0x' + '0'.repeat(24) + addr.toLowerCase().replace('0x', '');

                    // Query both directions separately and merge
                    const logsPromises = allTokens.flatMap((ti) => {
                        const addr = ti.tokenAddress;
                        return [
                            // Transfers FROM our address
                            provider.getLogs({
                                address: addr,
                                fromBlock: BigInt(fromBlk),
                                toBlock: BigInt(toBlk),
                                topics: [transferTopic, addressTopic(normalizedAddress)]
                            }).catch(() => []),
                            // Transfers TO our address
                            provider.getLogs({
                                address: addr,
                                fromBlock: BigInt(fromBlk),
                                toBlock: BigInt(toBlk),
                                topics: [transferTopic, null, addressTopic(normalizedAddress)]
                            }).catch(() => [])
                        ];
                    });
                    const logsArrays = await Promise.all(logsPromises);
                    const logs = logsArrays.flat();

                    // Decode logs with token metadata enrichment
                    const decoded = [];
                    const tokenInfoCache = new Map(); // tokenAddress -> { name, symbol, decimals }
                    for (const log of logs) {
                        try {
                            const tokenContract = new ethers.Contract(log.address, [
                                'event Transfer(address indexed from, address indexed to, uint256 value)',
                                'function name() view returns (string)',
                                'function symbol() view returns (string)',
                                'function decimals() view returns (uint8)'
                            ], provider);
                            const parsed = tokenContract.interface.parseLog({ topics: log.topics, data: log.data });

                            // get token metadata (cached)
                            let meta = tokenInfoCache.get(log.address);
                            if (!meta) {
                                try {
                                    const [name, symbol, decimals] = await Promise.all([
                                        tokenContract.name().catch(() => 'Unknown Token'),
                                        tokenContract.symbol().catch(() => 'UNK'),
                                        tokenContract.decimals().catch(() => 18)
                                    ]);
                                    meta = { name, symbol, decimals: Number(decimals) };
                                    tokenInfoCache.set(log.address, meta);
                                } catch (_) {
                                    meta = { name: 'Unknown Token', symbol: 'UNK', decimals: 18 };
                                    tokenInfoCache.set(log.address, meta);
                                }
                            }

                            const rawValue = parsed.args.value;
                            const formattedAmount = (() => {
                                try { return ethers.formatUnits(rawValue, meta.decimals); } catch { return rawValue.toString(); }
                            })();
                            decoded.push({
                                tokenAddress: log.address,
                                event: 'Transfer',
                                from: parsed.args.from,
                                to: parsed.args.to,
                                value: rawValue.toString(),
                                formattedAmount,
                                tokenName: meta.name,
                                tokenSymbol: meta.symbol,
                                tokenDecimals: String(meta.decimals),
                                transactionHash: log.transactionHash,
                                blockNumber: Number(log.blockNumber)
                            });
                        } catch (_) { /* ignore */ }
                    }
                    // Filter to those involving our address
                    const filtered = decoded.filter(e =>
                        e.from && e.to && (e.from.toLowerCase() === normalizedAddress.toLowerCase() || e.to.toLowerCase() === normalizedAddress.toLowerCase())
                    );
                    // Sort desc and limit
                    filtered.sort((a, b) => b.blockNumber - a.blockNumber);
                    results.tokenTransfers = filtered.slice(0, Number(limit));
                } catch (err) {
                    console.warn('Token transfer scan failed:', err.message);
                }
            }

            // Native transactions are not feasible to enumerate trustlessly without an indexer.
            // We return an empty list here in fallback mode unless a block range indexer is integrated.
            results.nativeTransactions = [];
        }

        results.totalCount = (results.nativeTransactions?.length || 0) + (results.tokenTransfers?.length || 0);

        return res.json({ success: true, ...results });
    } catch (error) {
        console.error('Error getting transactions for address:', error);
        return res.status(500).json({ error: error.message });
    }
});

// 21. Send Airtime API (Generates Token + Sends Request)
app.post('/api/airtime/send', async (req, res) => {
    try {
        const { phoneNumber, amount } = req.body;
        
        // Validate required fields
        if (!phoneNumber || !amount) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                message: 'phoneNumber and amount are required'
            });
        }
        
        // Hardcoded KikiiPay token (never changes)
        const KIKIIPAY_TOKEN = '8b906a93708b9e885bb895c0f78ddc369ab98b810defa80eec2a00f4117f4061';
        
        console.log(`📱 Processing airtime request for phone: ${phoneNumber}, amount: ${amount}`);
        console.log(`🔑 Using hardcoded KikiiPay token: ${KIKIIPAY_TOKEN.substring(0, 10)}...`);
        
        // Step 1: Send Airtime Request with hardcoded token
        console.log('📤 Sending airtime request with hardcoded token...');
        
        // Remove + from phone number if present
        const cleanPhone = phoneNumber.replace(/^\+/, '');
        
        // Prepare payload
        const payload = {
            amount: Math.floor(amount).toString(), // Convert to integer string
            phoneNumber: cleanPhone
        };
        
        console.log(`📤 Sending airtime request: ${JSON.stringify(payload)}`);
        
        // Make request to KikiiPay API
        const apiURL = 'https://kikiipay.zeaworldke.com/api/app/airtime';
        
        const response = await fetch(apiURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${KIKIIPAY_TOKEN}`
            },
            body: JSON.stringify(payload)
        });
        
        const responseBody = await response.text();
        console.log(`📱 Airtime purchase response - Status: ${response.status}, Body: ${responseBody}`);
        
        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                error: 'Airtime purchase failed',
                message: `Request failed with status code: ${response.status}`,
                kikiipayToken: KIKIIPAY_TOKEN.substring(0, 10) + '...',
                response: responseBody,
                timestamp: new Date().toISOString()
            });
        }
        
        // Parse the response
        let apiResponse;
        try {
            apiResponse = JSON.parse(responseBody);
        } catch (parseError) {
            console.error('Failed to parse response:', parseError);
            return res.status(500).json({
                success: false,
                error: 'Invalid response format',
                message: 'Failed to parse API response',
                kikiipayToken: KIKIIPAY_TOKEN.substring(0, 10) + '...',
                timestamp: new Date().toISOString()
            });
        }
        
        // Check if there was an error in the response
        if (apiResponse.error) {
            console.log(`❌ Transaction failed: ${apiResponse.message}`);
            return res.status(400).json({
                success: false,
                error: 'Transaction failed',
                message: apiResponse.message,
                kikiipayToken: KIKIIPAY_TOKEN.substring(0, 10) + '...',
                balance: apiResponse.balance || null,
                transactionId: apiResponse.transactionid || null,
                timestamp: new Date().toISOString()
            });
        }
        
        console.log(`✅ Airtime purchase successful - Transaction ID: ${apiResponse.transactionid}`);
        
        // Step 3: Attempt to send token (you can implement this based on your needs)
        try {
            console.log('🪙 Attempting token transfer...');
            // Here you can add your token transfer logic
            // For now, we'll just log it
            console.log('🪙 Token transfer logic would go here');
        } catch (tokenError) {
            console.log(`⚠️ Failed to send token: ${tokenError.message}`);
            // Don't fail the request if token transfer fails
        }
        
        // Return success response with all details
        res.json({
            success: true,
            message: 'Airtime sent successfully',
            phoneNumber: cleanPhone,
            amount: amount,
            kikiipayToken: KIKIIPAY_TOKEN.substring(0, 10) + '...',
            balance: apiResponse.balance || null,
            transactionId: apiResponse.transactionid || null,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error sending airtime:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// 22. Generate Airtime Token
app.post('/api/airtime/generate-token', async (req, res) => {
    try {
        const { phoneNumber, amount } = req.body;
        
        // Validate required fields
        if (!phoneNumber || !amount) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                message: 'phoneNumber and amount are required'
            });
        }
        
        console.log(`🔑 Generating airtime token for phone: ${phoneNumber}, amount: ${amount}`);
        
        // Generate a unique token (you can make this more sophisticated)
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const token = `airtime_${phoneNumber}_${amount}_${timestamp}_${randomString}`;
        
        // Store token info (in production, you'd use a database)
        const tokenInfo = {
            token: token,
            phoneNumber: phoneNumber,
            amount: amount,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes expiry
            used: false
        };
        
        console.log(`✅ Token generated: ${token}`);
        
        res.json({
            success: true,
            message: 'Token generated successfully',
            token: token,
            expiresAt: tokenInfo.expiresAt,
            phoneNumber: phoneNumber,
            amount: amount,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error generating token:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// 23. Get Airtime Status
app.get('/api/airtime/status/:transactionId', async (req, res) => {
    try {
        const { transactionId } = req.params;
        
        if (!transactionId) {
            return res.status(400).json({
                success: false,
                error: 'Missing transaction ID'
            });
        }
        
        console.log(`🔍 Checking airtime status for transaction: ${transactionId}`);
        
        // Here you could implement status checking logic
        // For now, we'll return a mock response
        res.json({
            success: true,
            transactionId: transactionId,
            status: 'completed',
            message: 'Airtime transaction completed successfully',
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error checking airtime status:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🚀 Token Factory API server running on port ${PORT}`);
    console.log(`📡 Factory Address: ${FACTORY_ADDRESS}`);
    console.log(`🔑 Wallet Address: ${wallet.address}`);
    console.log(`🔑 Private Key: ${formattedPrivateKey.substring(0, 10)}...`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🌐 API Documentation: http://localhost:${PORT}/api/tokens`);
}); 
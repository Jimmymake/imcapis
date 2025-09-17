#!/usr/bin/env node

const axios = require('axios');

const API_BASE = 'http://localhost:3001';

// Test configuration
const TEST_CONFIG = {
    tokenAddress: '', // Will be set after creating a token
    recipientAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6', // Example recipient
    amount: '1000000000000000000' // 1 token (18 decimals)
};

async function testAPI() {
    console.log('🚀 Testing Celo Token Factory API Transfer Features');
    console.log('==================================================\n');

    try {
        // 1. Check API health
        console.log('1. 🔍 Checking API health...');
        const health = await axios.get(`${API_BASE}/api/health`);
        console.log(`   ✅ API Status: ${health.data.status}\n`);

        // 2. Get wallet info
        console.log('2. 👛 Getting wallet info...');
        const walletInfo = await axios.get(`${API_BASE}/api/wallet/info`);
        console.log(`   ✅ Wallet Address: ${walletInfo.data.address}`);
        console.log(`   ✅ CELO Balance: ${walletInfo.data.celoBalance}\n`);

        // 3. List existing tokens
        console.log('3. 📋 Listing existing tokens...');
        const tokens = await axios.get(`${API_BASE}/api/tokens`);
        
        if (tokens.data.tokens && tokens.data.tokens.length > 0) {
            TEST_CONFIG.tokenAddress = tokens.data.tokens[0].address;
            console.log(`   ✅ Found ${tokens.data.tokens.length} tokens`);
            console.log(`   🎯 Using token: ${tokens.data.tokens[0].name} (${tokens.data.tokens[0].symbol})`);
            console.log(`   📍 Token Address: ${TEST_CONFIG.tokenAddress}\n`);
        } else {
            console.log('   ⚠️  No tokens found. Creating a test token...');
            
            // Create a test token
            const newToken = await axios.post(`${API_BASE}/api/tokens/create`, {
                name: 'Test Transfer Token',
                symbol: 'TTT',
                initialSupply: '1000000000000000000000', // 1000 tokens
                decimals: 18,
                icon: 'https://example.com/test-icon.png',
                description: 'A test token for transfer functionality'
            });
            
            TEST_CONFIG.tokenAddress = newToken.data.tokenAddress;
            console.log(`   ✅ Created test token: ${newToken.data.tokenAddress}\n`);
        }

        // 4. Get token balance before transfer
        console.log('4. 💰 Getting token balance before transfer...');
        const balanceBefore = await axios.get(`${API_BASE}/api/tokens/${TEST_CONFIG.tokenAddress}/balance/${walletInfo.data.address}`);
        console.log(`   ✅ Balance: ${balanceBefore.data.formattedBalance} ${balanceBefore.data.symbol}\n`);

        // 5. Transfer tokens
        console.log('5. 🔄 Transferring tokens...');
        const transfer = await axios.post(`${API_BASE}/api/tokens/transfer`, {
            tokenAddress: TEST_CONFIG.tokenAddress,
            to: TEST_CONFIG.recipientAddress,
            amount: TEST_CONFIG.amount
        });
        
        console.log(`   ✅ Transfer successful!`);
        console.log(`   📝 Transaction Hash: ${transfer.data.transactionHash}`);
        console.log(`   📤 From: ${transfer.data.from}`);
        console.log(`   📥 To: ${transfer.data.to}`);
        console.log(`   💰 Amount: ${transfer.data.amount}\n`);

        // 6. Get token balance after transfer
        console.log('6. 💰 Getting token balance after transfer...');
        const balanceAfter = await axios.get(`${API_BASE}/api/tokens/${TEST_CONFIG.tokenAddress}/balance/${walletInfo.data.address}`);
        console.log(`   ✅ New Balance: ${balanceAfter.data.formattedBalance} ${balanceAfter.data.symbol}\n`);

        // 7. Get recipient balance
        console.log('7. 👤 Getting recipient balance...');
        const recipientBalance = await axios.get(`${API_BASE}/api/tokens/${TEST_CONFIG.tokenAddress}/balance/${TEST_CONFIG.recipientAddress}`);
        console.log(`   ✅ Recipient Balance: ${recipientBalance.data.formattedBalance} ${recipientBalance.data.symbol}\n`);

        // 8. Test batch transfer
        console.log('8. 📦 Testing batch transfer...');
        const batchTransfer = await axios.post(`${API_BASE}/api/tokens/batch-transfer`, {
            tokenAddress: TEST_CONFIG.tokenAddress,
            transfers: [
                {
                    to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
                    amount: '500000000000000000' // 0.5 tokens
                },
                {
                    to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
                    amount: '300000000000000000' // 0.3 tokens
                }
            ]
        });
        
        console.log(`   ✅ Batch transfer completed!`);
        console.log(`   📊 Total transfers: ${batchTransfer.data.totalTransfers}`);
        console.log(`   ✅ Successful: ${batchTransfer.data.successfulTransfers}`);
        console.log(`   ❌ Failed: ${batchTransfer.data.failedTransfers}\n`);

        // 9. Get wallet token balances
        console.log('9. 🎒 Getting all wallet token balances...');
        const walletTokens = await axios.get(`${API_BASE}/api/wallet/tokens/${walletInfo.data.address}`);
        console.log(`   ✅ Found ${walletTokens.data.tokenCount} tokens in wallet`);
        
        walletTokens.data.tokens.forEach(token => {
            console.log(`   💰 ${token.symbol}: ${token.formattedBalance}`);
        });

        console.log('\n🎉 All tests completed successfully!');
        console.log('\n📚 Available endpoints:');
        console.log('   - POST /api/tokens/transfer - Transfer tokens');
        console.log('   - POST /api/tokens/batch-transfer - Batch transfer tokens');
        console.log('   - GET /api/tokens/{tokenAddress}/balance/{address} - Get token balance');
        console.log('   - GET /api/wallet/tokens/{address} - Get all token balances');
        console.log('   - POST /api/transaction/sign - Sign transaction');
        console.log('   - POST /api/transaction/execute - Execute signed transaction');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data?.error || error.message);
        process.exit(1);
    }
}

// Run the test
testAPI(); 
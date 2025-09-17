#!/usr/bin/env node

const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

// Test configuration
const TEST_ADDRESS = '0x1f56039e150bbDa48A3cFde28e9d39B1986b6FA2'; // Your issuing wallet
const TEST_TX_HASH = '0x9801ca5d7221fb50381f232a485c21e6bb80ddd3248de7c224a7378c00114868'; // Valid tx hash from your logs

async function testNewAPIs() {
    console.log('🚀 Testing New APIs\n');
    
    try {
        // 1. Test: List Tokens from Issuing Wallet
        console.log('1️⃣ Testing: List Tokens from Issuing Wallet');
        console.log('GET /api/wallet/issued-tokens');
        
        const issuedTokensResponse = await axios.get(`${API_BASE}/wallet/issued-tokens`);
        console.log('✅ Response:', JSON.stringify(issuedTokensResponse.data, null, 2));
        console.log('');
        
        // 2. Test: Check Transaction Status
        console.log('2️⃣ Testing: Check Transaction Status');
        console.log(`GET /api/transaction/${TEST_TX_HASH}/status`);
        
        const txStatusResponse = await axios.get(`${API_BASE}/transaction/${TEST_TX_HASH}/status`);
        console.log('✅ Response:', JSON.stringify(txStatusResponse.data, null, 2));
        console.log('');
        
        // 3. Test: List Total Assets for an Address
        console.log('3️⃣ Testing: List Total Assets for Address');
        console.log(`GET /api/wallet/${TEST_ADDRESS}/assets`);
        
        const assetsResponse = await axios.get(`${API_BASE}/wallet/${TEST_ADDRESS}/assets`);
        console.log('✅ Response:', JSON.stringify(assetsResponse.data, null, 2));
        console.log('');
        
        // 4. Test: List Assets for a Different Address (if you have one)
        console.log('4️⃣ Testing: List Assets for Different Address (example)');
        console.log('GET /api/wallet/0x1234567890123456789012345678901234567890/assets');
        
        try {
            const otherAssetsResponse = await axios.get(`${API_BASE}/wallet/0x1234567890123456789012345678901234567890/assets`);
            console.log('✅ Response:', JSON.stringify(otherAssetsResponse.data, null, 2));
        } catch (error) {
            console.log('⚠️ Expected error for invalid address:', error.response?.data?.error || error.message);
        }
        console.log('');
        
        console.log('🎉 All API tests completed successfully!');
        
    } catch (error) {
        console.error('❌ Error testing APIs:', error.response?.data || error.message);
        
        if (error.response?.status === 404) {
            console.log('\n💡 Tip: Make sure the API server is running on port 3000');
            console.log('   Run: cd packages/hardhat/api && node server.js');
        }
    }
}

// Run the tests
testNewAPIs();

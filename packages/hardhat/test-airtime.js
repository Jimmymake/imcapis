#!/usr/bin/env node

const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

// Test configuration
const TEST_PHONE = '+254700000000'; // Replace with actual test phone number
const TEST_AMOUNT = 100; // Amount in currency units

async function testAirtimeAPI() {
    console.log('📱 Testing Airtime API\n');
    
    try {
        // 1. Test: Send Airtime
        console.log('1️⃣ Testing: Send Airtime');
        console.log('POST /api/airtime/send');
        console.log(`Phone: ${TEST_PHONE}, Amount: ${TEST_AMOUNT}`);
        
        const airtimeResponse = await axios.post(`${API_BASE}/airtime/send`, {
            phoneNumber: TEST_PHONE,
            amount: TEST_AMOUNT
        });
        
        console.log('✅ Response:', JSON.stringify(airtimeResponse.data, null, 2));
        
        if (airtimeResponse.data.success && airtimeResponse.data.transactionId) {
            console.log(`\n🎉 Airtime sent successfully! Transaction ID: ${airtimeResponse.data.transactionId}`);
            
            // 2. Test: Check Airtime Status
            console.log('\n2️⃣ Testing: Check Airtime Status');
            console.log(`GET /api/airtime/status/${airtimeResponse.data.transactionId}`);
            
            const statusResponse = await axios.get(`${API_BASE}/airtime/status/${airtimeResponse.data.transactionId}`);
            console.log('✅ Status Response:', JSON.stringify(statusResponse.data, null, 2));
        }
        
        console.log('\n🎉 All airtime API tests completed successfully!');
        
    } catch (error) {
        console.error('❌ Error testing airtime APIs:', error.response?.data || error.message);
        
        if (error.response?.status === 400) {
            console.log('\n💡 Tip: Check your request parameters (phone, amount, token)');
        } else if (error.response?.status === 401) {
            console.log('\n💡 Tip: Check your authorization token');
        } else if (error.response?.status === 500) {
            console.log('\n💡 Tip: Check if the KikiiPay API is accessible');
        }
    }
}

// Test with different scenarios
async function testAirtimeScenarios() {
    console.log('\n🔍 Testing Different Scenarios\n');
    
    const scenarios = [
        {
            name: 'Valid Request',
            data: { phoneNumber: '+254700000000', amount: 100 }
        },
        {
            name: 'Missing Phone Number',
            data: { amount: 100 }
        },
        {
            name: 'Missing Amount',
            data: { phoneNumber: '+254700000000' }
        },
        {
            name: 'Phone with +',
            data: { phoneNumber: '+254700000000', amount: 100 }
        },
        {
            name: 'Phone without +',
            data: { phoneNumber: '254700000000', amount: 100 }
        }
    ];
    
    for (const scenario of scenarios) {
        console.log(`\n📋 Testing: ${scenario.name}`);
        try {
            const response = await axios.post(`${API_BASE}/airtime/send`, scenario.data);
            console.log(`✅ Status: ${response.status}, Success: ${response.data.success}`);
        } catch (error) {
            console.log(`❌ Status: ${error.response?.status || 'Network Error'}, Error: ${error.response?.data?.error || error.message}`);
        }
    }
}

// Run the tests
async function runAllTests() {
    console.log('🚀 Starting Airtime API Tests\n');
    
    // Test basic functionality
    await testAirtimeAPI();
    
    // Test different scenarios
    await testAirtimeScenarios();
    
    console.log('\n🎯 All tests completed!');
}

// Check if running as main script
if (require.main === module) {
    runAllTests().catch(console.error);
}

module.exports = { testAirtimeAPI, testAirtimeScenarios };

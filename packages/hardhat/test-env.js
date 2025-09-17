#!/usr/bin/env node

const path = require('path');

// Test script to verify environment variables are loaded correctly
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('🔍 Testing Environment Variables...');
console.log('=====================================');

// Check required variables
const requiredVars = ['PRIVATE_KEY', 'FACTORY_ADDRESS'];
const optionalVars = ['CELOSCAN_API_KEY', 'PORT', 'WC_PROJECT_ID'];

console.log('\n📋 Required Variables:');
requiredVars.forEach(varName => {
    const value = process.env[varName];
    if (value) {
        if (varName === 'PRIVATE_KEY') {
            const maskedValue = value.substring(0, 10) + '...';
            console.log(`   ✅ ${varName}: ${maskedValue}`);
        } else {
            console.log(`   ✅ ${varName}: ${value}`);
        }
    } else {
        console.log(`   ❌ ${varName}: NOT FOUND`);
    }
});

console.log('\n📋 Optional Variables:');
optionalVars.forEach(varName => {
    const value = process.env[varName];
    if (value) {
        console.log(`   ✅ ${varName}: ${value}`);
    } else {
        console.log(`   ⚠️  ${varName}: NOT SET (optional)`);
    }
});

console.log('\n🔍 Validation:');
const missingRequired = requiredVars.filter(varName => !process.env[varName]);

if (missingRequired.length === 0) {
    console.log('   ✅ All required environment variables are set!');
    console.log('   🚀 Ready to run the API server.');
} else {
    console.log('   ❌ Missing required environment variables:');
    missingRequired.forEach(varName => {
        console.log(`      - ${varName}`);
    });
    console.log('\n   💡 Please add the missing variables to your .env file.');
}

console.log('\n📝 Next Steps:');
console.log('   1. If all variables are set, you can start the API server:');
console.log('      cd api && npm start');
console.log('   2. If variables are missing, edit your .env file and run this test again.'); 
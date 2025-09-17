#!/bin/bash

echo "🚀 Setting up Celo Token Factory Project..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.template .env
    echo "✅ .env file created. Please edit it with your configuration."
else
    echo "✅ .env file already exists."
fi

# Install dependencies
echo "📦 Installing hardhat dependencies..."
npm install

echo "📦 Installing API dependencies..."
cd api
npm install
cd ..

# Compile contracts
echo "🔨 Compiling contracts..."
npm run compile

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your configuration:"
echo "   - PRIVATE_KEY: Your wallet private key"
echo "   - CELOSCAN_API_KEY: Your CeloScan API key (optional)"
echo "   - WC_PROJECT_ID: Your WalletConnect project ID"
echo ""
echo "2. Deploy contracts:"
echo "   npx hardhat run scripts/deploy.js --network alfajores"
echo ""
echo "3. Start the API server:"
echo "   cd api && npm start"
echo ""
echo "4. Test the API:"
echo "   curl http://localhost:3001/api/tokens"
echo "" 
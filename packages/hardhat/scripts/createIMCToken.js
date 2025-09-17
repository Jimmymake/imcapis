// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// When running the script with `npx hardhat run <script>` you'll find the Hardhat
// Runtime Environment's members available in the global scope.
const hre = require("hardhat");

async function main() {
  // Get the deployed TokenFactory address
  const FACTORY_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // New scalable factory address
  
  const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
  const tokenFactory = TokenFactory.attach(FACTORY_ADDRESS);

  // Create IMC Token
  console.log("Creating IMC Token...");
  
  const createTokenTx = await tokenFactory.createToken(
    "IMC Token",
    "IMC",
    1000000, // 1 million tokens
    18,
    "https://example.com/imc-logo.png",
    "IMC Token - A revolutionary token for the future of decentralized finance"
  );
  
  const receipt = await createTokenTx.wait();
  const event = receipt.logs.find(log => log.eventName === "TokenCreated");
  
  if (event) {
    console.log("✅ IMC Token created successfully!");
    console.log("Token Address:", event.args.tokenAddress);
    console.log("Token Name:", event.args.name);
    console.log("Token Symbol:", event.args.symbol);
    console.log("Total Supply:", hre.ethers.formatEther(event.args.totalSupply));
    console.log("Creator:", event.args.creator);
  }
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 
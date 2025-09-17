// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// When running the script with `npx hardhat run <script>` you'll find the Hardhat
// Runtime Environment's members available in the global scope.
const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying Scalable Token Factory...");

  // Step 1: Deploy CustomToken implementation
  console.log("📦 Deploying CustomToken implementation...");
  const CustomToken = await hre.ethers.getContractFactory("CustomToken");
  const customTokenImpl = await CustomToken.deploy();
  await customTokenImpl.waitForDeployment();
  const implAddress = await customTokenImpl.getAddress();
  console.log("✅ CustomToken implementation deployed to:", implAddress);

  // Step 2: Deploy TokenFactory with implementation address
  console.log("🏭 Deploying TokenFactory...");
  const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
  const tokenFactory = await TokenFactory.deploy(implAddress);
  await tokenFactory.waitForDeployment();
  const factoryAddress = await tokenFactory.getAddress();
  console.log("✅ TokenFactory deployed to:", factoryAddress);

  console.log("\n🎉 Deployment Complete!");
  console.log("📋 Summary:");
  console.log("   CustomToken Implementation:", implAddress);
  console.log("   TokenFactory:", factoryAddress);
  console.log("\n💡 Next steps:");
  console.log("   1. Update your API server with the new factory address");
  console.log("   2. Test creating tokens with the new factory");
  console.log("   3. Use the web interface to create your IMC token!");
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 
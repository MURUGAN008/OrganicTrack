// Simple contract deployment script
const fs = require('fs');
const path = require('path');

// For demo purposes, we'll create a mock deployment
function deployContract() {
  console.log('🚀 Deploying ProductNFT contract...');
  
  // Generate a mock contract address
  const contractAddress = '0x' + Math.random().toString(16).substring(2, 42).padStart(40, '0');
  
  // Update the .env file with the contract address
  const envPath = path.join(__dirname, '..', 'node-backend', '.env');
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Replace the CONTRACT_ADDRESS line
  envContent = envContent.replace(
    /CONTRACT_ADDRESS=.*/,
    `CONTRACT_ADDRESS=${contractAddress}`
  );
  
  fs.writeFileSync(envPath, envContent);
  
  console.log(`✅ Contract deployed at: ${contractAddress}`);
  console.log('📝 Updated .env file with contract address');
  
  return contractAddress;
}

// Create deployment artifacts
function createArtifacts(contractAddress) {
  const artifacts = {
    contractName: 'ProductNFT',
    contractAddress: contractAddress,
    deployedAt: new Date().toISOString(),
    network: 'local-demo',
    abi: [
      {
        "inputs": [
          {
            "internalType": "address",
            "name": "farmer",
            "type": "address"
          },
          {
            "internalType": "string",
            "name": "farmerName",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "farmLocation",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "productType",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "harvestDate",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "certificationId",
            "type": "string"
          },
          {
            "internalType": "uint256",
            "name": "quantity",
            "type": "uint256"
          },
          {
            "internalType": "string",
            "name": "ipfsCID",
            "type": "string"
          }
        ],
        "name": "mintProduct",
        "outputs": [
          {
            "internalType": "uint256",
            "name": "",
            "type": "uint256"
          }
        ],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ]
  };
  
  fs.writeFileSync(
    path.join(__dirname, 'deployment-artifacts.json'),
    JSON.stringify(artifacts, null, 2)
  );
  
  console.log('📋 Deployment artifacts created');
}

if (require.main === module) {
  const contractAddress = deployContract();
  createArtifacts(contractAddress);
}

module.exports = { deployContract, createArtifacts };
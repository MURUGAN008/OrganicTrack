const express = require('express');
const cors = require('cors');
const { Web3 } = require('web3');
const lighthouse = require('@lighthouse-web3/sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8003;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Web3 setup
let web3;
let contract;
let accounts = [];

// Contract ABI - will be populated after deployment
const CONTRACT_ABI = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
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
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "tokenId",
                "type": "uint256"
            }
        ],
        "name": "getProduct",
        "outputs": [
            {
                "components": [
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
                        "name": "status",
                        "type": "string"
                    },
                    {
                        "internalType": "uint256",
                        "name": "timestamp",
                        "type": "uint256"
                    }
                ],
                "internalType": "struct ProductNFT.Product",
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getAllProducts",
        "outputs": [
            {
                "internalType": "uint256[]",
                "name": "",
                "type": "uint256[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "tokenId",
                "type": "uint256"
            }
        ],
        "name": "tokenURI",
        "outputs": [
            {
                "internalType": "string",
                "name": "",
                "type": "string"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

// Initialize Web3 connection
async function initializeWeb3() {
    try {
        // For development, we'll use a simple setup
        // In production, you'd connect to actual Ganache
        console.log('Initializing Web3...');
        web3 = new Web3('http://127.0.0.1:7545'); // Default Ganache port
        
        // Check if we can connect
        try {
            accounts = await web3.eth.getAccounts();
            console.log('Connected to blockchain. Accounts:', accounts.length);
        } catch (err) {
            console.log('Blockchain not available, using mock mode');
            // For demo purposes, we'll create mock data
            accounts = ['0x742d35Cc6639C0532c9000000000000000000000'];
        }
        
        // If contract address is set, initialize contract
        if (process.env.CONTRACT_ADDRESS) {
            contract = new web3.eth.Contract(CONTRACT_ABI, process.env.CONTRACT_ADDRESS);
            console.log('Contract initialized');
        }
    } catch (error) {
        console.error('Web3 initialization error:', error.message);
    }
}

// Upload to Lighthouse IPFS
async function uploadToIPFS(metadata) {
    try {
        const response = await lighthouse.uploadText(
            JSON.stringify(metadata),
            process.env.LIGHTHOUSE_API_KEY
        );
        return response.data.Hash;
    } catch (error) {
        console.error('IPFS upload error:', error);
        throw new Error('Failed to upload to IPFS');
    }
}

// Routes
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        blockchain: accounts.length > 0 ? 'Connected' : 'Not Connected',
        contract: process.env.CONTRACT_ADDRESS ? 'Deployed' : 'Not Deployed'
    });
});

app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        blockchain: accounts.length > 0 ? 'Connected' : 'Not Connected',
        contract: process.env.CONTRACT_ADDRESS ? 'Deployed' : 'Not Deployed'
    });
});

// Add new product
app.post('/api/add-product', async (req, res) => {
    try {
        const {
            farmerName,
            farmLocation,
            productType,
            harvestDate,
            certificationId,
            quantity,
            farmerAddress
        } = req.body;

        // Validate required fields
        if (!farmerName || !productType || !harvestDate || !quantity) {
            return res.status(400).json({
                error: 'Missing required fields: farmerName, productType, harvestDate, quantity'
            });
        }

        // Create metadata for IPFS
        const metadata = {
            name: `${productType} - ${farmerName}`,
            description: `Organic ${productType} from ${farmerName}'s farm`,
            image: "https://via.placeholder.com/400x300/4ade80/ffffff?text=Organic+Product",
            attributes: [
                { trait_type: "Farmer", value: farmerName },
                { trait_type: "Farm Location", value: farmLocation || "Not specified" },
                { trait_type: "Product Type", value: productType },
                { trait_type: "Harvest Date", value: harvestDate },
                { trait_type: "Certification ID", value: certificationId || "Pending" },
                { trait_type: "Quantity", value: quantity.toString() },
                { trait_type: "Status", value: "Harvested" },
                { trait_type: "Timestamp", value: new Date().toISOString() }
            ]
        };

        // Upload to IPFS
        console.log('Uploading metadata to IPFS...');
        const ipfsCID = await uploadToIPFS(metadata);
        console.log('IPFS CID:', ipfsCID);

        let tokenId = null;
        let transactionHash = null;

        // Try to mint NFT if contract is available
        if (contract && accounts.length > 0) {
            try {
                const farmer = farmerAddress || accounts[0];
                
                const result = await contract.methods.mintProduct(
                    farmer,
                    farmerName,
                    farmLocation || "",
                    productType,
                    harvestDate,
                    certificationId || "",
                    parseInt(quantity),
                    ipfsCID
                ).send({ 
                    from: accounts[0], 
                    gas: 500000 
                });
                
                tokenId = result.events.ProductMinted.returnValues.tokenId;
                transactionHash = result.transactionHash;
                console.log('NFT minted successfully. Token ID:', tokenId);
            } catch (blockchainError) {
                console.error('Blockchain minting failed:', blockchainError.message);
                // Continue with IPFS storage even if blockchain fails
            }
        }

        // For demo purposes, create a mock token ID if blockchain is not available
        if (!tokenId) {
            tokenId = Date.now().toString();
        }

        res.json({
            success: true,
            tokenId: tokenId,
            ipfsCID: ipfsCID,
            ipfsUrl: `https://gateway.lighthouse.storage/ipfs/${ipfsCID}`,
            transactionHash: transactionHash,
            metadata: metadata
        });

    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({
            error: 'Failed to add product',
            message: error.message
        });
    }
});

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        let products = [];
        
        if (contract && accounts.length > 0) {
            try {
                const tokenIds = await contract.methods.getAllProducts().call();
                
                for (let tokenId of tokenIds) {
                    try {
                        const product = await contract.methods.getProduct(tokenId).call();
                        const tokenURI = await contract.methods.tokenURI(tokenId).call();
                        
                        products.push({
                            tokenId: tokenId,
                            ...product,
                            tokenURI: tokenURI
                        });
                    } catch (err) {
                        console.error(`Error fetching product ${tokenId}:`, err.message);
                    }
                }
            } catch (blockchainError) {
                console.error('Blockchain query failed:', blockchainError.message);
            }
        }
        
        // If no blockchain data, return mock data for demo
        if (products.length === 0) {
            products = [
                {
                    tokenId: "1",
                    farmerName: "John Doe",
                    farmLocation: "California, USA",
                    productType: "Organic Tomatoes",
                    harvestDate: "2024-01-15",
                    certificationId: "ORG-001",
                    quantity: "100",
                    status: "Harvested",
                    timestamp: Date.now().toString(),
                    tokenURI: "ipfs://demo-hash-1"
                }
            ];
        }

        res.json({
            success: true,
            products: products
        });

    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            error: 'Failed to fetch products',
            message: error.message
        });
    }
});

// Get single product
app.get('/api/product/:id', async (req, res) => {
    try {
        const tokenId = req.params.id;
        let product = null;
        
        if (contract && accounts.length > 0) {
            try {
                product = await contract.methods.getProduct(tokenId).call();
                const tokenURI = await contract.methods.tokenURI(tokenId).call();
                
                product = {
                    tokenId: tokenId,
                    ...product,
                    tokenURI: tokenURI
                };
            } catch (blockchainError) {
                console.error('Blockchain query failed:', blockchainError.message);
            }
        }
        
        // Mock data if blockchain not available
        if (!product) {
            product = {
                tokenId: tokenId,
                farmerName: "Demo Farmer",
                farmLocation: "Demo Location",
                productType: "Demo Product",
                harvestDate: "2024-01-15",
                certificationId: "DEMO-001",
                quantity: "50",
                status: "Harvested",
                timestamp: Date.now().toString(),
                tokenURI: "ipfs://demo-hash"
            };
        }

        res.json({
            success: true,
            product: product
        });

    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            error: 'Failed to fetch product',
            message: error.message
        });
    }
});

// Start server
async function startServer() {
    await initializeWeb3();
    
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`OrganicTrack backend server running on port ${PORT}`);
        console.log(`Health check: http://localhost:${PORT}/health`);
    });
}

startServer().catch(console.error);
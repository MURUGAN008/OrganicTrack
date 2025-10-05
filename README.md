# OrganicTrack - Blockchain Organic Product Tracking System

A full-stack blockchain application that tracks the lifecycle of organic products from farmers to customers using Ethereum NFTs and IPFS storage.

## 🌟 Features

### Core Functionality
- **Product Registration**: Farmers can register organic products on the blockchain
- **NFT Minting**: Each product becomes an ERC-721 NFT with unique tokenID
- **IPFS Storage**: Product metadata stored on IPFS via Lighthouse Network
- **QR Code Generation**: Each product gets a QR code linking to its metadata
- **Product History**: Complete traceability from harvest to delivery
- **Status Tracking**: Real-time updates (Harvested, Shipped, Delivered)

### Technical Features
- **Blockchain Integration**: Ethereum-compatible smart contracts
- **Decentralized Storage**: IPFS metadata storage with Lighthouse
- **Modern UI**: React with Tailwind CSS and Shadcn/UI components
- **API Architecture**: RESTful APIs with FastAPI proxy and Node.js backend
- **Responsive Design**: Mobile and desktop optimized

## 🚀 Live Demo

- **Frontend**: https://organic-track.preview.emergentagent.com
- **API Health**: https://organic-track.preview.emergentagent.com/api/health

## 🔄 Quick Test

**Add Product via API**:
```bash
curl -X POST "https://organic-track.preview.emergentagent.com/api/add-product" \
-H "Content-Type: application/json" \
-d '{
  "farmerName": "John Doe",
  "farmLocation": "California, USA", 
  "productType": "Organic Tomatoes",
  "harvestDate": "2024-01-15",
  "certificationId": "ORG-001",
  "quantity": "100"
}'
```

## 📋 Key Components

1. **React Frontend** (Port 3000) - Modern UI with QR codes
2. **Node.js Backend** (Port 8003) - Blockchain & IPFS integration  
3. **FastAPI Proxy** (Port 8001) - Request routing
4. **Smart Contract** - ERC-721 NFT for products
5. **Lighthouse IPFS** - Decentralized metadata storage

## 🛠️ Technology Stack

- **Frontend**: React 19, Tailwind CSS, Shadcn/UI
- **Backend**: Node.js, Express, Web3.js
- **Blockchain**: Solidity, ERC-721 NFTs
- **Storage**: IPFS via Lighthouse Network
- **Database**: MongoDB (via proxy)

Happy coding! 🚀

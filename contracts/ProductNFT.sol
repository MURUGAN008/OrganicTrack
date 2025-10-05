// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract ProductNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;
    
    struct Product {
        string farmerName;
        string farmLocation;
        string productType;
        string harvestDate;
        string certificationId;
        uint256 quantity;
        string status;
        uint256 timestamp;
    }
    
    mapping(uint256 => Product) public products;
    mapping(address => uint256[]) public farmerProducts;
    
    event ProductMinted(
        uint256 indexed tokenId,
        address indexed farmer,
        string farmerName,
        string productType,
        string ipfsCID
    );
    
    event StatusUpdated(
        uint256 indexed tokenId,
        string newStatus,
        uint256 timestamp
    );

    constructor() ERC721("OrganicTrack Product", "OTP") {}

    function mintProduct(
        address farmer,
        string memory farmerName,
        string memory farmLocation,
        string memory productType,
        string memory harvestDate,
        string memory certificationId,
        uint256 quantity,
        string memory ipfsCID
    ) public returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(farmer, tokenId);
        
        string memory tokenURI = string(abi.encodePacked("ipfs://", ipfsCID));
        _setTokenURI(tokenId, tokenURI);
        
        products[tokenId] = Product({
            farmerName: farmerName,
            farmLocation: farmLocation,
            productType: productType,
            harvestDate: harvestDate,
            certificationId: certificationId,
            quantity: quantity,
            status: "Harvested",
            timestamp: block.timestamp
        });
        
        farmerProducts[farmer].push(tokenId);
        
        emit ProductMinted(tokenId, farmer, farmerName, productType, ipfsCID);
        
        return tokenId;
    }
    
    function updateStatus(uint256 tokenId, string memory newStatus) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender || owner() == msg.sender, "Not authorized");
        
        products[tokenId].status = newStatus;
        products[tokenId].timestamp = block.timestamp;
        
        emit StatusUpdated(tokenId, newStatus, block.timestamp);
    }
    
    function getProduct(uint256 tokenId) public view returns (Product memory) {
        require(_exists(tokenId), "Token does not exist");
        return products[tokenId];
    }
    
    function getFarmerProducts(address farmer) public view returns (uint256[] memory) {
        return farmerProducts[farmer];
    }
    
    function getAllProducts() public view returns (uint256[] memory) {
        uint256 totalSupply = _tokenIdCounter.current();
        uint256[] memory result = new uint256[](totalSupply);
        
        for (uint256 i = 0; i < totalSupply; i++) {
            result[i] = i;
        }
        
        return result;
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
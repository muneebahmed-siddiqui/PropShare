// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title PropShareMarketplace
/// @notice A marketplace for tokenized real estate with primary and secondary markets
contract PropShareMarketplace is ERC1155, Ownable, Pausable, ReentrancyGuard {

    // ─── State Variables ────────────────────────────────
    uint256 public propertyCounter;
    uint256 public listingCounter;
    address public admin;

    enum PropertyStatus { LISTED, FUNDING, FULLY_FUNDED, REMOVED }

    struct Property {
        uint256 id;
        address seller;
        string metadataURI;
        uint256 totalTokens;
        uint256 pricePerToken;
        uint256 tokensSold;
        PropertyStatus status;
        bool exists;
    }

    struct SecondaryListing {
        uint256 id;
        uint256 propertyId;
        address seller;
        uint256 amount;
        uint256 pricePerToken;
        bool isActive;
    }

    mapping(uint256 => Property) public properties;
    mapping(uint256 => SecondaryListing) public secondaryListings;
    mapping(uint256 => uint256[]) public propertyToListings;

    // ─── Events ─────────────────────────────────────────
    event PropertyListed(
        uint256 indexed propertyId,
        address indexed seller,
        uint256 totalTokens,
        uint256 pricePerToken,
        string metadataURI
    );
    event TokensPurchased(
        uint256 indexed propertyId,
        address indexed buyer,
        uint256 amount,
        uint256 totalPrice
    );
    event PropertyStatusUpdated(uint256 indexed propertyId, PropertyStatus status);
    event PropertyRemoved(uint256 indexed propertyId);
    event TokensListedForSale(
        uint256 indexed listingId,
        uint256 indexed propertyId,
        address indexed seller,
        uint256 amount,
        uint256 pricePerToken
    );
    event ListingCancelled(uint256 indexed listingId);
    event ListingPurchased(
        uint256 indexed listingId,
        address indexed buyer,
        uint256 amount,
        uint256 totalPrice
    );

    // ─── Modifiers ──────────────────────────────────────
    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    // ─── Constructor ────────────────────────────────────
    constructor() ERC1155("") Ownable(msg.sender) {
        admin = msg.sender;
    }

    // ═══════════════════════════════════════════════════
    //                PROPERTY MANAGEMENT
    // ═══════════════════════════════════════════════════

    /// @notice List a new property and mint tokens
    function listProperty(
        string calldata metadataURI,
        uint256 totalTokens,
        uint256 pricePerToken
    ) external whenNotPaused returns (uint256 propertyId) {
        require(totalTokens > 0, "Tokens must be > 0");
        require(pricePerToken > 0, "Price must be > 0");
        require(bytes(metadataURI).length > 0, "URI required");

        propertyCounter++;
        propertyId = propertyCounter;

        properties[propertyId] = Property({
            id: propertyId,
            seller: msg.sender,
            metadataURI: metadataURI,
            totalTokens: totalTokens,
            pricePerToken: pricePerToken,
            tokensSold: 0,
            status: PropertyStatus.LISTED,
            exists: true
        });

        // Mint all tokens to the seller
        _mint(msg.sender, propertyId, totalTokens, "");

        emit PropertyListed(propertyId, msg.sender, totalTokens, pricePerToken, metadataURI);
    }

    /// @notice Admin removes a property
    function removeProperty(uint256 propertyId) external onlyAdmin {
        require(properties[propertyId].exists, "Property not found");
        properties[propertyId].status = PropertyStatus.REMOVED;
        emit PropertyRemoved(propertyId);
    }

    // ═══════════════════════════════════════════════════
    //                  PRIMARY MARKET
    // ═══════════════════════════════════════════════════

    /// @notice Buy tokens directly from the property seller
    function buyTokens(
        uint256 propertyId,
        uint256 amount
    ) external payable whenNotPaused nonReentrant {
        Property storage prop = properties[propertyId];
        require(prop.exists, "Property not found");
        require(prop.status != PropertyStatus.REMOVED, "Property removed");
        require(amount > 0, "Amount must be > 0");

        uint256 totalCost = amount * prop.pricePerToken;
        require(msg.value == totalCost, "Incorrect ETH sent");

        // Check seller has enough tokens
        uint256 sellerBalance = balanceOf(prop.seller, propertyId);
        require(sellerBalance >= amount, "Not enough tokens available");

        // Transfer tokens from seller to buyer
        _safeTransferFrom(prop.seller, msg.sender, propertyId, amount, "");

        // Transfer ETH to seller
        (bool sent, ) = payable(prop.seller).call{value: msg.value}("");
        require(sent, "ETH transfer failed");

        // Update sold count
        prop.tokensSold += amount;

        // Update status
        if (prop.tokensSold == prop.totalTokens) {
            prop.status = PropertyStatus.FULLY_FUNDED;
            emit PropertyStatusUpdated(propertyId, PropertyStatus.FULLY_FUNDED);
        } else if (prop.tokensSold > 0 && prop.status == PropertyStatus.LISTED) {
            prop.status = PropertyStatus.FUNDING;
            emit PropertyStatusUpdated(propertyId, PropertyStatus.FUNDING);
        }

        emit TokensPurchased(propertyId, msg.sender, amount, totalCost);
    }

    // ═══════════════════════════════════════════════════
    //                 SECONDARY MARKET
    // ═══════════════════════════════════════════════════

    /// @notice List your tokens for sale on the secondary market
    function listTokensForSale(
        uint256 propertyId,
        uint256 amount,
        uint256 pricePerToken
    ) external whenNotPaused returns (uint256 listingId) {
        require(amount > 0, "Amount must be > 0");
        require(pricePerToken > 0, "Price must be > 0");
        require(balanceOf(msg.sender, propertyId) >= amount, "Not enough tokens");

        listingCounter++;
        listingId = listingCounter;

        // Transfer tokens to contract for escrow
        _safeTransferFrom(msg.sender, address(this), propertyId, amount, "");

        secondaryListings[listingId] = SecondaryListing({
            id: listingId,
            propertyId: propertyId,
            seller: msg.sender,
            amount: amount,
            pricePerToken: pricePerToken,
            isActive: true
        });

        propertyToListings[propertyId].push(listingId);

        emit TokensListedForSale(listingId, propertyId, msg.sender, amount, pricePerToken);
    }

    /// @notice Cancel your secondary listing and get tokens back
    function cancelListing(uint256 listingId) external whenNotPaused nonReentrant {
        SecondaryListing storage listing = secondaryListings[listingId];
        require(listing.isActive, "Listing not active");
        require(listing.seller == msg.sender, "Not your listing");

        listing.isActive = false;

        // Return tokens to seller
        _safeTransferFrom(address(this), msg.sender, listing.propertyId, listing.amount, "");

        emit ListingCancelled(listingId);
    }

    /// @notice Buy tokens from a secondary listing
    function buyListedTokens(
        uint256 listingId,
        uint256 amount
    ) external payable whenNotPaused nonReentrant {
        SecondaryListing storage listing = secondaryListings[listingId];
        require(listing.isActive, "Listing not active");
        require(amount > 0, "Amount must be > 0");
        require(amount <= listing.amount, "Not enough tokens in listing");

        uint256 totalCost = amount * listing.pricePerToken;
        require(msg.value == totalCost, "Incorrect ETH sent");

        // Update listing
        listing.amount -= amount;
        if (listing.amount == 0) {
            listing.isActive = false;
        }

        // Transfer tokens from contract to buyer
        _safeTransferFrom(address(this), msg.sender, listing.propertyId, amount, "");

        // Transfer ETH to seller
        (bool sent, ) = payable(listing.seller).call{value: msg.value}("");
        require(sent, "ETH transfer failed");

        emit ListingPurchased(listingId, msg.sender, amount, totalCost);
    }

    // ═══════════════════════════════════════════════════
    //                  VIEW FUNCTIONS
    // ═══════════════════════════════════════════════════

    function getProperty(uint256 propertyId) external view returns (Property memory) {
        require(properties[propertyId].exists, "Property not found");
        return properties[propertyId];
    }

    function getSecondaryListing(uint256 listingId) external view returns (SecondaryListing memory) {
        return secondaryListings[listingId];
    }

    function getActiveListingsForProperty(uint256 propertyId) external view returns (SecondaryListing[] memory) {
        uint256[] memory listingIds = propertyToListings[propertyId];
        
        // Count active listings first
        uint256 activeCount = 0;
        for (uint256 i = 0; i < listingIds.length; i++) {
            if (secondaryListings[listingIds[i]].isActive) {
                activeCount++;
            }
        }

        // Build result array
        SecondaryListing[] memory active = new SecondaryListing[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < listingIds.length; i++) {
            if (secondaryListings[listingIds[i]].isActive) {
                active[index] = secondaryListings[listingIds[i]];
                index++;
            }
        }
        return active;
    }

    function getAvailableTokens(uint256 propertyId) external view returns (uint256) {
        require(properties[propertyId].exists, "Property not found");
        return balanceOf(properties[propertyId].seller, propertyId);
    }

    function getTokenBalance(address user, uint256 propertyId) external view returns (uint256) {
        return balanceOf(user, propertyId);
    }

    // ═══════════════════════════════════════════════════
    //                  ADMIN FUNCTIONS
    // ═══════════════════════════════════════════════════

    function pause() external onlyAdmin {
        _pause();
    }

    function unpause() external onlyAdmin {
        _unpause();
    }

    function updateAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "Invalid address");
        admin = newAdmin;
    }

    // Required for ERC1155 to receive tokens (escrow)
    function onERC1155Received(address, address, uint256, uint256, bytes memory)
        public pure returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(address, address, uint256[] memory, uint256[] memory, bytes memory)
        public pure returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }
}
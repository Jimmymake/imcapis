// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/proxy/Clones.sol";
import "./CustomToken.sol";

contract TokenFactory {
    address public immutable implementation;

    struct TokenInfo {
        address tokenAddress;
        string name;
        string symbol;
        uint256 totalSupply;
        uint8 decimals;
        string icon;
        string description;
        address creator;
        uint256 createdAt;
    }

    TokenInfo[] public allTokens;
    mapping(address => TokenInfo[]) public userTokens;
    mapping(address => bool) public isFactoryToken;

    event TokenCreated(address indexed tokenAddress, string name, string symbol, uint256 totalSupply, address indexed creator);
    event TokenMinted(address indexed tokenAddress, address indexed to, uint256 amount);
    event TokenBurned(address indexed tokenAddress, address indexed from, uint256 amount);
    event TokenMetadataUpdated(address indexed tokenAddress, string icon, string description);

    constructor(address _implementation) {
        implementation = _implementation;
    }

    function createToken(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply_,
        uint8 decimals_,
        string memory icon_,
        string memory description_
    ) external returns (address) {
        address clone = Clones.clone(implementation);
        CustomToken(clone).initialize(
            name_,
            symbol_,
            initialSupply_,
            decimals_,
            icon_,
            description_,
            msg.sender
        );
        TokenInfo memory info = TokenInfo({
            tokenAddress: clone,
            name: name_,
            symbol: symbol_,
            totalSupply: initialSupply_ * 10 ** decimals_,
            decimals: decimals_,
            icon: icon_,
            description: description_,
            creator: msg.sender,
            createdAt: block.timestamp
        });
        allTokens.push(info);
        userTokens[msg.sender].push(info);
        isFactoryToken[clone] = true;
        emit TokenCreated(clone, name_, symbol_, initialSupply_ * 10 ** decimals_, msg.sender);
        return clone;
    }

    function mintToken(address token, address to, uint256 amount) external {
        require(isFactoryToken[token], "Not a factory token");
        require(CustomToken(token).owner() == msg.sender, "Only owner can mint");
        CustomToken(token).mint(to, amount);
        emit TokenMinted(token, to, amount);
    }

    function burnToken(address token, uint256 amount) external {
        require(isFactoryToken[token], "Not a factory token");
        CustomToken(token).burn(amount);
        emit TokenBurned(token, msg.sender, amount);
    }

    function updateTokenMetadata(address token, string memory icon_, string memory description_) external {
        require(isFactoryToken[token], "Not a factory token");
        require(CustomToken(token).owner() == msg.sender, "Only owner can update");
        CustomToken(token).updateMetadata(icon_, description_);
        emit TokenMetadataUpdated(token, icon_, description_);
    }

    function getAllTokens() external view returns (TokenInfo[] memory) {
        return allTokens;
    }

    function getUserTokens(address user) external view returns (TokenInfo[] memory) {
        return userTokens[user];
    }

    function getTokenInfo(address token) external view returns (TokenInfo memory) {
        require(isFactoryToken[token], "Not a factory token");
        for (uint i = 0; i < allTokens.length; i++) {
            if (allTokens[i].tokenAddress == token) {
                return allTokens[i];
            }
        }
        revert("Token not found");
    }

    function getTokenCount() external view returns (uint256) {
        return allTokens.length;
    }
}
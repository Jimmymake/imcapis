// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

contract CustomToken is Initializable, ERC20Upgradeable, OwnableUpgradeable {
    string public tokenIcon;
    string public tokenDescription;
    uint8 private _customDecimals;
    bool private _initialized;

    function initialize(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply_,
        uint8 decimals_,
        string memory icon_,
        string memory description_,
        address owner_
    ) external initializer {
        require(!_initialized, "Already initialized");
        require(owner_ != address(0), "Invalid owner address");
        require(bytes(name_).length > 0, "Name cannot be empty");
        require(bytes(symbol_).length > 0, "Symbol cannot be empty");
        require(initialSupply_ > 0, "Initial supply must be greater than 0");
        require(decimals_ <= 18, "Decimals cannot exceed 18");
        
        __ERC20_init(name_, symbol_);
        __Ownable_init(owner_);
        _customDecimals = decimals_;
        tokenIcon = icon_;
        tokenDescription = description_;
        _mint(owner_, initialSupply_ * 10 ** decimals_);
        _initialized = true;
    }

    function decimals() public view override returns (uint8) {
        return _customDecimals;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }

    function updateMetadata(string memory icon_, string memory description_) external onlyOwner {
        tokenIcon = icon_;
        tokenDescription = description_;
    }
}
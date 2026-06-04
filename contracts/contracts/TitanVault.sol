// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
// TitanVault — USDC yield vault with shares
contract TitanVault {
    address public owner;
    uint256 public totalShares;
    mapping(address => uint256) public shares;
    event Deposited(address indexed user, uint256 usdc, uint256 minted);
    event Withdrawn(address indexed user, uint256 burned, uint256 usdc);
    constructor() { owner = msg.sender; }
    function deposit() external payable {
        require(msg.value > 0, "Zero USDC");
        uint256 supply = totalShares;
        uint256 assets = address(this).balance - msg.value;
        uint256 s = (supply == 0 || assets == 0) ? msg.value : msg.value * supply / assets;
        shares[msg.sender] += s;
        totalShares += s;
        emit Deposited(msg.sender, msg.value, s);
    }
    function withdraw(uint256 shareAmt) external {
        require(shares[msg.sender] >= shareAmt, "Insufficient shares");
        uint256 usdc = shareAmt * address(this).balance / totalShares;
        shares[msg.sender] -= shareAmt;
        totalShares -= shareAmt;
        payable(msg.sender).transfer(usdc);
        emit Withdrawn(msg.sender, shareAmt, usdc);
    }
    function totalAssets() external view returns (uint256) { return address(this).balance; }
    function pricePerShare() external view returns (uint256) {
        if (totalShares == 0) return 1e18;
        return address(this).balance * 1e18 / totalShares;
    }
    function myShares(address user) external view returns (uint256) { return shares[user]; }
}
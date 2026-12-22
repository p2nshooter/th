// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @dev Test-only stand-ins: a 6-decimal USDC, a Chainlink-style ETH/USD feed, a treasury exposing OWNER, a wallet refusing ETH.
contract UsdcTiruan is ERC20 {
    constructor() ERC20("USD Coin", "USDC") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address ke, uint256 n) external { _mint(ke, n); }
}

contract HargaTiruan {
    int256 public jawaban;
    uint256 public waktu;
    function atur(int256 j, uint256 t) external { jawaban = j; waktu = t; }
    function decimals() external pure returns (uint8) { return 8; }
    function description() external pure returns (string memory) { return "ETH / USD"; }
    function latestRoundData() external view returns (uint80, int256, uint256, uint256, uint80) { return (1, jawaban, waktu, waktu, 1); }
}

contract KasTiruan {
    address public immutable OWNER;
    constructor(address o) { OWNER = o; }
}

contract TolakEth {
    function beliEth(address c, uint256[] calldata n) external payable {
        (bool ok, bytes memory r) = c.call{value: msg.value}(abi.encodeWithSignature("beliEth(uint256[])", n));
        if (!ok) assembly { revert(add(r, 32), mload(r)) }
    }
    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) { return this.onERC721Received.selector; }
}

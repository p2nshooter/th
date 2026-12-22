// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ThSitus721} from "./ThSitus721.sol";

interface IKasPemilik {
    function OWNER() external view returns (address);
}

/**
 * @title ThPenerbit — deploys th website contracts (two deployers cover all nine, in one run) (owner, 22 Dec 2026: "sekaligus, sekali run";
 *  "harganya $10 semuanya, usdc/eth base, buybacknya non aktifin").
 * @notice Its constructor creates ThSitus721 for the websites dari…sampai. Each sells every NFT at the same fixed price in USDC
 *  or ETH and pays the AXTO OWNER wallet directly; that wallet is read from the treasury contract on chain, never typed in.
 *  It is sent through the deterministic deployment proxy with a fixed salt, so its address — and the website addresses
 *  (its nonces 1, 2, …) — are known before anyone sends it, whoever pays the gas. It holds no funds.
 */
contract ThPenerbit {
    address[] public situs;

    event Terbit(uint256 indexed ke, string domain, address kontrak);

    /// @param dari first website number (1–9); @param sampai last website number (dari–9). Two deployers (1–5, 6–9) keep each
    ///  transaction far under the 16,777,216 gas per transaction cap; both go out in the same run.
    constructor(address kas, address usdc, address hargaEth, uint256 harga, uint256 dari, uint256 sampai) {
        address pemilik = IKasPemilik(kas).OWNER();
        require(pemilik != address(0) && dari >= 1 && dari <= sampai && sampai <= 9, "config");
        string[9] memory nama = ["AURELITH", "VERDANTIA", "TEMPORAYA", "ARKAVIA", "SONORIA", "LUMENARA", "KULTURAVA", "ASTRAVERA", "ETHEREON"];
        for (uint256 i = dari - 1; i < sampai; i++) {
            string memory domain = string.concat(_angka(i + 1), "th.my.id");
            ThSitus721 c = new ThSitus721(
                nama[i], domain, pemilik, usdc, hargaEth, harga
            );
            situs.push(address(c));
            emit Terbit(i + 1, domain, address(c));
        }
    }

    function semua() external view returns (address[] memory) {
        return situs;
    }

    function _angka(uint256 n) private pure returns (string memory) {
        bytes memory b = new bytes(1);
        b[0] = bytes1(uint8(48 + n));
        return string(b);
    }
}

// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ThSitus721} from "./ThSitus721.sol";

interface IKasPemilik {
    function OWNER() external view returns (address);
}

/**
 * @title ThPenerbit — deploys the nine th website contracts in ONE transaction (owner, 22 Dec 2026: "sekaligus, sekali run").
 * @notice Its constructor creates ThSitus721 for 1th.my.id … 9th.my.id, each tied to the treasury Kas v3 and paying its
 *  royalty to the treasury's OWNER (read from the treasury, never typed in). It is sent through the deterministic deployment
 *  proxy with a fixed salt, so its address — and therefore the nine website addresses (its nonces 1–9) — are known before
 *  anyone sends it, whoever pays the gas. It holds no funds and has no functions besides reading the list.
 */
contract ThPenerbit {
    address public immutable KAS;
    address[9] public situs;

    event Terbit(uint256 indexed ke, string domain, address kontrak);

    constructor(address kas) {
        KAS = kas;
        address pemilik = IKasPemilik(kas).OWNER();
        require(pemilik != address(0), "kas");
        string[9] memory nama = ["AURELITH", "VERDANTIA", "TEMPORAYA", "ARKAVIA", "SONORIA", "LUMENARA", "KULTURAVA", "ASTRAVERA", "ETHEREON"];
        for (uint256 i = 0; i < 9; i++) {
            string memory domain = string.concat(_angka(i + 1), "th.my.id");
            ThSitus721 c = new ThSitus721(
                nama[i],
                nama[i],
                domain,
                string.concat("https://", domain, "/nft/"),
                string.concat("https://", domain, "/kontrak.json"),
                kas,
                pemilik
            );
            situs[i] = address(c);
            emit Terbit(i + 1, domain, address(c));
        }
    }

    function semua() external view returns (address[9] memory) {
        return situs;
    }

    function _angka(uint256 n) private pure returns (string memory) {
        bytes memory b = new bytes(1);
        b[0] = bytes1(uint8(48 + n));
        return string(b);
    }
}

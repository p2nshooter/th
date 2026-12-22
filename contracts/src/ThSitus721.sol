// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

interface IKasPindah {
    function pindah(address dari, address ke, uint256 nomor) external;
}

/**
 * @title ThSitus721 — the single NFT contract of one th website (1th.my.id … 9th.my.id).
 * @notice One website = one contract. Its halls (Aula) and its Masterpiece gallery are ranges of token numbers in this
 *  one contract, never separate contracts:
 *   - regular NFT: number = hall index (0–99) × 10,000,000 + sequence (0–9,999,999); gallery = hall index / 10 + 1,
 *     hall within the gallery = hall index % 10 + 1;
 *   - Masterpiece: number = 1,000,000,000 + Masterpiece number (1–100).
 *  Any other number is refused, so no hall can hold more than 10,000,000 NFTs and the Masterpiece gallery no more than 100.
 *  NFTs are minted only when bought (lazy mint), by the treasury contract (Kas) in the same transaction as the payment, so
 *  the first price is recorded there for good. Every transfer — marketplace or wallet to wallet — is reported to the Kas,
 *  which keeps the holder number (Address 1–4) and the buyback right; the report cannot be skipped and the Kas never
 *  refuses a transfer. Nothing in this contract can be changed after deployment: no owner, no admin, no upgrade, and the
 *  royalty is fixed at 2.5 %.
 */
contract ThSitus721 is ERC721, ERC2981 {
    using Strings for uint256;

    uint256 public constant PER_AULA = 10_000_000;
    uint256 public constant JUMLAH_AULA = 100;
    uint256 public constant AWAL_MAHAKARYA = 1_000_000_000;
    uint256 public constant JUMLAH_MAHAKARYA = 100;
    uint96 public constant ROYALTI_BPS = 250;

    address public immutable KAS;
    /// @notice The website this contract belongs to, e.g. "1th.my.id" (fixed for good).
    string public situs;
    string private _dasar;
    string private _kontrak;

    error BukanKas();
    error NomorTidakSah();

    constructor(
        string memory nama,
        string memory simbol,
        string memory situs_,
        string memory dasarURI,
        string memory kontrakURI_,
        address kas,
        address penerimaRoyalti
    ) ERC721(nama, simbol) {
        require(kas != address(0) && penerimaRoyalti != address(0) && bytes(situs_).length > 0, "config");
        KAS = kas;
        situs = situs_;
        _dasar = dasarURI;
        _kontrak = kontrakURI_;
        _setDefaultRoyalty(penerimaRoyalti, ROYALTI_BPS);
    }

    /// @notice True for every number this website can ever issue.
    function sah(uint256 nomor) public pure returns (bool) {
        return nomor < AWAL_MAHAKARYA || (nomor > AWAL_MAHAKARYA && nomor <= AWAL_MAHAKARYA + JUMLAH_MAHAKARYA);
    }

    /// @notice Where a number belongs: (true, 0, n) for Masterpiece n; (false, gallery 1–10, hall 1–10) for a regular NFT.
    function letak(uint256 nomor) external pure returns (bool mahakarya, uint256 galeri, uint256 aula, uint256 urut) {
        if (!sah(nomor)) revert NomorTidakSah();
        if (nomor > AWAL_MAHAKARYA) return (true, 0, 0, nomor - AWAL_MAHAKARYA);
        uint256 a = nomor / PER_AULA;
        return (false, a / 10 + 1, a % 10 + 1, nomor % PER_AULA);
    }

    /// @notice Mints `nomor` to `ke`; only the Kas, after the buyer has paid in the same transaction.
    function cetak(address ke, uint256 nomor) external {
        if (msg.sender != KAS) revert BukanKas();
        if (!sah(nomor)) revert NomorTidakSah();
        _mint(ke, nomor);
    }

    function ada(uint256 nomor) external view returns (bool) {
        return _ownerOf(nomor) != address(0);
    }

    function tokenURI(uint256 nomor) public view override returns (string memory) {
        _requireOwned(nomor);
        return string.concat(_dasar, nomor.toString());
    }

    function contractURI() external view returns (string memory) {
        return _kontrak;
    }

    function _update(address to, uint256 nomor, address auth) internal override returns (address from) {
        from = super._update(to, nomor, auth);
        IKasPindah(KAS).pindah(from, to, nomor);
    }

    function supportsInterface(bytes4 id) public view override(ERC721, ERC2981) returns (bool) {
        return ERC721.supportsInterface(id) || ERC2981.supportsInterface(id);
    }
}

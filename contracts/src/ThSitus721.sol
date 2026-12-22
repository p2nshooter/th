// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

interface IHargaEth {
    function decimals() external view returns (uint8);
    function latestRoundData() external view returns (uint80, int256, uint256, uint256, uint80);
}

/**
 * @title ThSitus721 — the single NFT contract of one th website (1th.my.id … 9th.my.id).
 * @notice One website = one contract. Its halls (Aula) and its Masterpiece gallery are ranges of token numbers in this
 *  one contract, never separate contracts:
 *   - regular NFT: number = hall index (0–99) × 10,000,000 + sequence (0–9,999,999); gallery = hall index / 10 + 1,
 *     hall within the gallery = hall index % 10 + 1;
 *   - Masterpiece: number = 1,000,000,000 + Masterpiece number (1–100).
 *  Any other number is refused. Every NFT has one fixed price (HARGA, in USD with 6 decimals), paid on Base in USDC or in
 *  ETH at the Chainlink ETH/USD price of that moment; the payment goes straight to the payee in the same transaction as
 *  the mint, so the contract never holds money. An NFT exists only once it is bought, so "sold" = `ada(nomor)`.
 *  Nothing can be changed after deployment: no owner, no admin, no upgrade, no buyback, royalty fixed at 2.5 %.
 */
contract ThSitus721 is ERC721, ERC2981 {
    using Strings for uint256;

    uint256 public constant PER_AULA = 10_000_000;
    uint256 public constant JUMLAH_AULA = 100;
    uint256 public constant AWAL_MAHAKARYA = 1_000_000_000;
    uint256 public constant JUMLAH_MAHAKARYA = 100;
    uint96 public constant ROYALTI_BPS = 250;
    /// @notice An ETH/USD price older than this is refused (the Base feed updates at least every 20 minutes).
    uint256 public constant UMUR_HARGA_MAKS = 1 hours;

    /// @notice Receives every payment and the royalty (fixed for good).
    address public immutable PENERIMA;
    IERC20 public immutable USDC;
    IHargaEth public immutable HARGA_ETH;
    /// @notice Price of every NFT in USD, 6 decimals (10_000_000 = $10).
    uint256 public immutable HARGA;
    /// @notice The website this contract belongs to, e.g. "1th.my.id" (fixed for good).
    string public situs;

    event Dibeli(uint256 indexed nomor, address indexed pembeli, bool eth, uint256 dibayar);

    error NomorTidakSah();
    error HargaEthTidakSah();
    error EthKurang();
    error KirimEthGagal();
    error Kosong();
    error UsdcGagal();

    constructor(
        string memory nama,
        string memory situs_,
        address penerima,
        address usdc,
        address feed,
        uint256 harga
    ) ERC721(nama, "") {
        require(penerima != address(0) && usdc != address(0) && feed != address(0) && harga > 0 && bytes(situs_).length > 0, "config");
        PENERIMA = penerima;
        USDC = IERC20(usdc);
        HARGA_ETH = IHargaEth(feed);
        HARGA = harga;
        situs = situs_;
        _setDefaultRoyalty(penerima, ROYALTI_BPS);
    }

    /// @notice True for every number this website can ever issue.
    function sah(uint256 nomor) public pure returns (bool) {
        return nomor < AWAL_MAHAKARYA || (nomor > AWAL_MAHAKARYA && nomor <= AWAL_MAHAKARYA + JUMLAH_MAHAKARYA);
    }

    /// @notice Price of one NFT in wei now (rounded up), from the Chainlink ETH/USD feed on Base.
    function hargaEth() public view returns (uint256) {
        (, int256 usd, , uint256 waktu, ) = HARGA_ETH.latestRoundData();
        if (usd <= 0 || waktu > block.timestamp || block.timestamp - waktu > UMUR_HARGA_MAKS) revert HargaEthTidakSah();
        uint256 d = HARGA_ETH.decimals();
        // HARGA (USD, 6 decimals) × 10^18 wei × 10^d / (usd × 10^6)
        uint256 pembilang = HARGA * 1e18 * (10 ** d);
        uint256 penyebut = uint256(usd) * 1e6;
        return (pembilang + penyebut - 1) / penyebut;
    }

    /// @notice Buys NFTs with USDC (approve HARGA × count first). Each must be valid and not yet sold.
    function beli(uint256[] calldata nomor) external {
        uint256 n = _cetakSemua(nomor, false);
        if (!USDC.transferFrom(msg.sender, PENERIMA, HARGA * n)) revert UsdcGagal();
    }

    /// @notice Buys NFTs with ETH: send at least `hargaEth() × count`; anything above is returned in the same transaction.
    function beliEth(uint256[] calldata nomor) external payable {
        uint256 wajib = hargaEth() * nomor.length;
        if (msg.value < wajib) revert EthKurang();
        _cetakSemua(nomor, true);
        _kirim(PENERIMA, wajib);
        if (msg.value > wajib) _kirim(msg.sender, msg.value - wajib);
    }

    function _cetakSemua(uint256[] calldata nomor, bool eth) private returns (uint256) {
        if (nomor.length == 0) revert Kosong();
        uint256 satuan = eth ? hargaEth() : HARGA;
        for (uint256 i = 0; i < nomor.length; i++) {
            if (!sah(nomor[i])) revert NomorTidakSah();
            _mint(msg.sender, nomor[i]); // plain mint: no callback; reverts when already sold
            emit Dibeli(nomor[i], msg.sender, eth, satuan);
        }
        return nomor.length;
    }

    function _kirim(address ke, uint256 jumlah) private {
        (bool ok, ) = payable(ke).call{value: jumlah}("");
        if (!ok) revert KirimEthGagal();
    }

    function ada(uint256 nomor) external view returns (bool) {
        return _ownerOf(nomor) != address(0);
    }

    function tokenURI(uint256 nomor) public view override returns (string memory) {
        _requireOwned(nomor);
        return string.concat("https://", situs, "/nft/", nomor.toString());
    }

    function contractURI() external view returns (string memory) {
        return string.concat("https://", situs, "/kontrak.json");
    }

    /// @notice The symbol equals the name (stored once).
    function symbol() public view override returns (string memory) {
        return name();
    }

    function supportsInterface(bytes4 id) public view override(ERC721, ERC2981) returns (bool) {
        return ERC721.supportsInterface(id) || ERC2981.supportsInterface(id);
    }
}

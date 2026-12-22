// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

interface IGaleri {
    function cetak(address ke, uint256 nomor) external;
}

/// @notice Test stand-in for the treasury: mints through the website contract and records every transfer report.
contract KasTiruan {
    struct Catatan {
        address dari;
        address ke;
        uint256 nomor;
    }

    address public OWNER;
    Catatan[] public laporan;

    constructor() {
        OWNER = msg.sender;
    }
    mapping(address => mapping(uint256 => uint8)) public urutan;

    function cetak(address galeri, address ke, uint256 nomor) external {
        IGaleri(galeri).cetak(ke, nomor);
    }

    function pindah(address dari, address ke, uint256 nomor) external {
        laporan.push(Catatan(dari, ke, nomor));
        if (ke != address(0) && urutan[msg.sender][nomor] < 4) urutan[msg.sender][nomor] += 1;
    }

    function jumlahLaporan() external view returns (uint256) {
        return laporan.length;
    }
}

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("MyNFTModule", (m) => {
    const nft = m.contract("MyNFT");

    // Добавляем уникальный id для каждого вызова
    const nft1 = m.call(nft, "mintNFT", [m.getAccount(0), "https://api.example.com/nft/0.json"], {
        id: "MintNFT_0"
    });

    const nft2 = m.call(nft, "mintNFT", [m.getAccount(0), "https://api.example.com/nft/1.json"], {
        id: "MintNFT_1"
    });

    const nft3 = m.call(nft, "mintNFT", [m.getAccount(0), "https://api.example.com/nft/2.json"], {
        id: "MintNFT_2"
    });

    return { nft };
});
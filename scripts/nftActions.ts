import hrp from "hardhat";
import MyNFTModule from "../ignition/modules/MyNFT.js";

const { network } = hrp;

async function main() {
    // Подключаемся к среде (используем ту же логику connect для v3)
    const { ethers, ignition } = await (network as any).connect({
        network: "hardhatOp",
        chainType: "op",
    });

    console.log("Деплой и минт NFT...");
    const { nft } = await ignition.deploy(MyNFTModule);
    const nftAddress = await nft.getAddress();

    const [owner] = await ethers.getSigners();

    console.log(`\nКонтракт NFT развернут по адресу: ${nftAddress}`);
    console.log("--- Проверка владения и метаданных ---");

    for (let i = 0; i < 3; i++) {
        const tokenOwner = await nft.ownerOf(i);
        const uri = await nft.tokenURI(i);

        console.log(`NFT #${i}:`);
        console.log(`  Owner: ${tokenOwner}`);
        console.log(`  URI:   ${uri}`);
        console.log(tokenOwner === owner.address ? "  [Статус: Владелец подтвержден]" : "  [Статус: Ошибка владельца]");
    }
}

main().catch(console.error);
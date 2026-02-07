import { expect } from "chai";
import hre from "hardhat";
import MyNFTModule from "../ignition/modules/MyNFT.js";

describe("MyNFT ERC-721 Unit Tests", function () {
    async function deployNFTFixture() {
        const network = (hre as any).network;
        const { ethers, ignition } = await network.connect();
        const [owner, otherAccount] = await ethers.getSigners();

        const { nft } = await ignition.deploy(MyNFTModule);

        return { nft, owner, otherAccount, ethers };
    }

    describe("Success cases", function () {
        it("Should track ownership correctly", async function () {
            const { nft, owner } = await deployNFTFixture();
            // Твой модуль минтит ID 0, 1, 2 на Account(0)
            expect(await nft.ownerOf(0)).to.equal(owner.address);
        });

        it("Should return correct tokenURI", async function () {
            const { nft } = await deployNFTFixture();
            const uri = await nft.tokenURI(0);
            expect(uri).to.contain("api.example.com/nft/0.json");
        });

        it("Should allow owner to mint new NFT", async function () {
            const { nft, otherAccount } = await deployNFTFixture();
            // Минтим токен #3
            await nft.mintNFT(otherAccount.address, "ipfs://new-nft");
            expect(await nft.ownerOf(3)).to.equal(otherAccount.address);
        });
    });

    describe("Reverts", function () {
        it("Should fail if non-owner tries to mint", async function () {
            const { nft, otherAccount } = await deployNFTFixture();
            await expect(
                nft.connect(otherAccount).mintNFT(otherAccount.address, "ipfs://fail")
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });

        it("Should fail when querying non-existent token", async function () {
            const { nft, ethers } = await deployNFTFixture();
            await expect(nft.ownerOf(99)).to.be.revert(ethers);
        });
    });
});
import { expect } from "chai";
import hre from "hardhat";
import MyTokenModule from "../ignition/modules/TestToken1.js";

describe("MyToken ERC-20 Unit Tests", function () {
    async function deployTokenFixture() {
        const network = (hre as any).network;
        const { ethers, ignition } = await network.connect();
        const [owner, otherAccount, addr2] = await ethers.getSigners();

        const { myToken } = await ignition.deploy(MyTokenModule);

        return { myToken, owner, otherAccount, addr2, ethers };
    }

    describe("Minting & Basics", function () {
        it("Should assign the total supply to the owner", async function () {
            const { myToken, owner } = await deployTokenFixture();
            expect(await myToken.balanceOf(owner.address)).to.equal(1000n * 10n ** 18n);
        });
    });

    describe("Transfer & Approval Logic", function () {
        it("Should transfer tokens correctly", async function () {
            const { myToken, owner, otherAccount } = await deployTokenFixture();
            await myToken.transfer(otherAccount.address, 100n);
            expect(await myToken.balanceOf(otherAccount.address)).to.equal(100n);
        });

        it("Should handle approvals and transferFrom", async function () {
            const { myToken, owner, otherAccount, addr2 } = await deployTokenFixture();

            await myToken.approve(otherAccount.address, 200n);

            await myToken.connect(otherAccount).transferFrom(owner.address, addr2.address, 150n);

            expect(await myToken.balanceOf(addr2.address)).to.equal(150n);
            expect(await myToken.allowance(owner.address, otherAccount.address)).to.equal(50n);
        });
    });

    describe("Reverts (Negative tests)", function () {
        it("Should fail if transfer amount exceeds balance", async function () {
            const { myToken, otherAccount, owner } = await deployTokenFixture();
            await expect(
                myToken.connect(otherAccount).transfer(owner.address, 1n)
            ).to.be.revertedWithCustomError(myToken, "ERC20InsufficientBalance");
        });

        it("Should fail if transferFrom exceeds allowance", async function () {
            const { myToken, owner, otherAccount, addr2 } = await deployTokenFixture();
            await myToken.approve(otherAccount.address, 50n);
            await expect(
                myToken.connect(otherAccount).transferFrom(owner.address, addr2.address, 100n)
            ).to.be.revertedWithCustomError(myToken, "ERC20InsufficientAllowance");
        });
    });
});
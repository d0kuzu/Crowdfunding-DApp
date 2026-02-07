import hrp from "hardhat";
import MyTokenModule from "../ignition/modules/TestToken1.js";

const { network } = hrp;

async function main() {
    const { ethers, ignition } = await (network as any).connect({
        network: "hardhatOp",
        chainType: "op",
    });

    console.log("Начинаем сессию в сети hardhatOp...");

    const { myToken } = await ignition.deploy(MyTokenModule);
    const myTokenAddress = await myToken.getAddress();

    console.log(`Контракт развернут по адресу: ${myTokenAddress}`);

    // 3. Получаем signers
    const [owner, addr1, addr2] = await ethers.getSigners();

    console.log("--- Выполнение транзакций ---");

    const ownerBalance = await myToken.balanceOf(owner.address);
    console.log(`Balance owner: ${ownerBalance.toString()}`);

    const tx2 = await myToken.transfer(addr1.address, 200n);
    await tx2.wait();
    console.log(`Transfer tx hash: ${tx2.hash}`);
    const addr1Balance = await myToken.balanceOf(addr1.address);
    console.log(`Balance addr1: ${addr1Balance.toString()}`);

    const tx3 = await myToken.approve(addr1.address, 300n);
    await tx3.wait();
    console.log(`Approve tx hash: ${tx3.hash}`);

    const tx4 = await myToken.connect(addr1).transferFrom(owner.address, addr2.address, 150n);
    await tx4.wait();
    console.log(`TransferFrom tx hash: ${tx4.hash}`);

    const addr2Balance = await myToken.balanceOf(addr2.address);
    console.log(`Balance addr2: ${addr2Balance.toString()}`);

    const finalOwnerBalance = await myToken.balanceOf(owner.address);
    console.log(`Final owner balance: ${finalOwnerBalance.toString()}`);

    console.log("--- Все транзакции завершены успешно! ---");
}

main().catch((error) => {
    console.error("Ошибка при выполнении скрипта:", error);
    process.exitCode = 1;
});
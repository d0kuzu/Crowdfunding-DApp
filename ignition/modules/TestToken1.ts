import {buildModule} from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("TestToken1Module", (m) => {
    const myToken = m.contract("TestToken1");

    const amount = 1000n * 10n ** 18n;

    const accounts = [
        m.getAccount(0),
        m.getAccount(1),
        m.getAccount(2),
        m.getAccount(3),
        m.getAccount(4),
    ];

    for (const acc of accounts) {
        m.call(myToken, "mint", [acc, amount]);
    }

    return { myToken };
});
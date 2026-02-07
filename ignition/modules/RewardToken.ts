import {buildModule} from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("RewardTokenModule", (m) => {
    const myToken = m.contract("RewardToken");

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
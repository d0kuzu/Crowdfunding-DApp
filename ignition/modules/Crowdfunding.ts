import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CrowdfundingModule", (m) => {
    const rewardToken = m.contract("RewardToken");
    const token1 = m.contract("TestToken1");
    const token2 = m.contract("TestToken2");

    const crowdfunding = m.contract("Crowdfunding", [rewardToken]);

    // передаём право mint'а
    m.call(rewardToken, "transferOwnership", [crowdfunding], {
        id: "TransferRewardOwnership",
    });

    // разрешаем токены
    m.call(crowdfunding, "setAllowedToken", [token1, true], {
        id: "AllowTK1",
    });

    m.call(crowdfunding, "setAllowedToken", [token2, true], {
        id: "AllowTK2",
    });

    // раздаём токены аккаунтам
    const amount = 1_000n * 10n ** 18n;

    for (let i = 0; i < 5; i++) {
        m.call(token1, "mint", [m.getAccount(i), amount], {
            id: `MintTK1_${i}`,
        });

        m.call(token2, "mint", [m.getAccount(i), amount], {
            id: `MintTK2_${i}`,
        });
    }

    return { rewardToken, token1, token2, crowdfunding };
});
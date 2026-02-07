import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("FixedBankModule", (m) => {
    const fixedBank = m.contract("FixedBank");
    return { fixedBank };
});
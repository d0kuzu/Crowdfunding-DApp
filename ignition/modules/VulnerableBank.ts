import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("VulnerableBankModule", (m) => {
    const vulnerableBank = m.contract("VulnerableBank");
    return { vulnerableBank };
});
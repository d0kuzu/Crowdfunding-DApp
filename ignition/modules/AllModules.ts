import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import MyTokenModule from "./TestToken1.js"; // Путь к вашему TestToken1.ts
import MyNFTModule from "./MyNFT.js";     // Путь к вашему MyNFT.ts

export default buildModule("AllModules", (m) => {
    const { myToken } = m.useModule(MyTokenModule);

    const { nft } = m.useModule(MyNFTModule);

    return { myToken, nft };
});
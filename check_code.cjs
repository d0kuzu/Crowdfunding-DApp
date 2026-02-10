
const hre = require("hardhat");

async function main() {
    const tk2Addr = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
    // Access ethers directly or via hre
    const code = await hre.ethers.provider.getCode(tk2Addr);
    console.log(`Code at ${tk2Addr}: ${code.length > 2 ? "EXISTS (" + code.length + " bytes)" : "DOES NOT EXIST"}`);

    const tk1Addr = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
    const code1 = await hre.ethers.provider.getCode(tk1Addr);
    console.log(`Code at ${tk1Addr}: ${code1.length > 2 ? "EXISTS (" + code1.length + " bytes)" : "DOES NOT EXIST"}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

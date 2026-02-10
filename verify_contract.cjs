
const hre = require("hardhat");

async function main() {
    const cfAddr = "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";
    console.log(`Checking address: ${cfAddr}`);

    // 1. Check Code
    const code = await hre.ethers.provider.getCode(cfAddr);
    console.log(`Code length: ${code.length}`);
    if (code === "0x") {
        console.error("ERROR: No code at address!");
        return;
    }

    // 2. Try to call projectCount
    const Crowdfunding = await hre.ethers.getContractAt("Crowdfunding", cfAddr);
    try {
        const count = await Crowdfunding.projectCount();
        console.log(`Project Count: ${count.toString()}`);
    } catch (e) {
        console.error("Error calling projectCount:", e);
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

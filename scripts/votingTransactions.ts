import hrp from "hardhat";
import VotingModule from "../ignition/modules/Voting.js";

const { network } = hrp;

async function main() {
    const { ethers, ignition } = await (network as any).connect({
        network: "hardhatOp",
        chainType: "op",
    });

    console.log("Starting session in hardhatOp network...");

    const { voting } = await ignition.deploy(VotingModule);
    const votingAddress = await voting.getAddress();

    console.log(`Voting contract deployed at: ${votingAddress}`);

    // Get signers
    const [owner, voter1, voter2, voter3] = await ethers.getSigners();

    console.log("--- Executing transactions ---");

    // Add candidates
    const tx1 = await voting.connect(owner).addCandidate("Candidate A");
    await tx1.wait();
    console.log(`Added Candidate A, tx hash: ${tx1.hash}`);

    const tx2 = await voting.connect(owner).addCandidate("Candidate B");
    await tx2.wait();
    console.log(`Added Candidate B, tx hash: ${tx2.hash}`);

    // Cast votes
    const tx3 = await voting.connect(voter1).vote("Candidate A");
    await tx3.wait();
    console.log(`Voter1 voted for Candidate A, tx hash: ${tx3.hash}`);

    const tx4 = await voting.connect(voter2).vote("Candidate B");
    await tx4.wait();
    console.log(`Voter2 voted for Candidate B, tx hash: ${tx4.hash}`);

    const tx5 = await voting.connect(voter3).vote("Candidate A");
    await tx5.wait();
    console.log(`Voter3 voted for Candidate A, tx hash: ${tx5.hash}`);

    // Check results
    const votesA = await voting.getVotes("Candidate A");
    console.log(`Votes for Candidate A: ${votesA.toString()}`);

    const votesB = await voting.getVotes("Candidate B");
    console.log(`Votes for Candidate B: ${votesB.toString()}`);

    console.log("--- All transactions completed successfully! ---");
}

main().catch((error) => {
    console.error("Error executing script:", error);
    process.exitCode = 1;
});
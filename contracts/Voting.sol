// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {
    address public owner;
    mapping(string => uint256) public votes;
    string[] public candidates;
    mapping(address => bool) public hasVoted;

    constructor() {
        owner = msg.sender;
    }

    function addCandidate(string memory name) public {
        require(msg.sender == owner, "Only owner can add candidates");
        candidates.push(name);
        votes[name] = 0;
    }

    function vote(string memory candidate) public {
        require(!hasVoted[msg.sender], "You have already voted");
        // For simplicity, assume candidate exists (in production, add check)
        votes[candidate]++;
        hasVoted[msg.sender] = true;
    }

    function getVotes(string memory candidate) public view returns (uint256) {
        return votes[candidate];
    }

    function getCandidates() public view returns (string[] memory) {
        return candidates;
    }
}
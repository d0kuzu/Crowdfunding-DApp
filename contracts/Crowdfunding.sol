// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IRewardToken {
    function mint(address to, uint256 amount) external;
}

contract Crowdfunding is Ownable {
    struct Project {
        string title;
        address owner;
        uint256 totalDonated;
        bool exists;
    }

    uint256 public projectCount;

    mapping(uint256 => Project) public projects;

    // разрешённые токены для доната
    mapping(address => bool) public allowedTokens;

    IRewardToken public rewardToken;

    event ProjectCreated(uint256 indexed projectId, string title, address owner);
    event Donated(
        address indexed user,
        uint256 indexed projectId,
        address token,
        uint256 amount,
        uint256 reward
    );

    constructor(address _rewardToken) Ownable(msg.sender) {
        rewardToken = IRewardToken(_rewardToken);
    }

    // === ADMIN ===
    function setAllowedToken(address token, bool allowed) external onlyOwner {
        allowedTokens[token] = allowed;
    }

    // === PROJECTS ===
    function createProject(string calldata title) external {
        projects[projectCount] = Project({
            title: title,
            owner: msg.sender,
            totalDonated: 0,
            exists: true
        });

        emit ProjectCreated(projectCount, title, msg.sender);
        projectCount++;
    }

    // === DONATE ===
    function donate(
        uint256 projectId,
        address token,
        uint256 amount,
        uint256 rewardAmount
    ) external {
        require(projects[projectId].exists, "Project not found");
        require(allowedTokens[token], "Token not allowed");
        require(amount > 0, "Amount is zero");

        // забираем донат
        IERC20(token).transferFrom(msg.sender, address(this), amount);

        projects[projectId].totalDonated += amount;

        // выдаём награду
        if (rewardAmount > 0) {
            rewardToken.mint(msg.sender, rewardAmount);
        }

        emit Donated(msg.sender, projectId, token, amount, rewardAmount);
    }
}
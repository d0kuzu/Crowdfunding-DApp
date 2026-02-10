// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IRewardToken {
    function mint(address to, uint256 amount) external;
}

contract Crowdfunding is Ownable {
    enum ProjectStatus { Open, Successful, Failed }

    struct ProjectInfo {
         string title;
         address owner;
         uint256 totalFundedValue; 
         uint256 minGoal;
         uint256 maxGoal;
         ProjectStatus status;
         bool fundsClaimed;
    }

    uint256 public projectCount;
    mapping(uint256 => ProjectInfo) public projects;
    
    // projectId => user => token => amount
    mapping(uint256 => mapping(address => mapping(address => uint256))) public donations; 
    
    // projectId => token => totalAmount
    mapping(uint256 => mapping(address => uint256)) public projectTokenBalances;

    // projectId => user => rewardToClaim
    mapping(uint256 => mapping(address => uint256)) public pendingRewards;

    mapping(address => bool) public allowedTokens;

    IRewardToken public rewardToken;

    event ProjectCreated(uint256 indexed projectId, string title, address owner, uint256 minGoal, uint256 maxGoal);
    event Donated(address indexed user, uint256 indexed projectId, address token, uint256 amount, uint256 value, uint256 potentialReward);
    event ProjectClosed(uint256 indexed projectId, ProjectStatus status);
    event FundsClaimed(uint256 indexed projectId, address owner, address token, uint256 amount);
    event Refunded(uint256 indexed projectId, address user, address token, uint256 amount);
    event RewardClaimed(uint256 indexed projectId, address user, uint256 amount);

    constructor(address _rewardToken) Ownable(msg.sender) {
        rewardToken = IRewardToken(_rewardToken);
    }

    function setAllowedToken(address token, bool allowed) external onlyOwner {
        allowedTokens[token] = allowed;
    }

    function createProject(string calldata title, uint256 minGoal, uint256 maxGoal) external {
        require(minGoal > 0, "Min goal must be > 0");
        require(maxGoal >= minGoal, "Max goal must be >= min goal");

        projects[projectCount] = ProjectInfo({
            title: title,
            owner: msg.sender,
            totalFundedValue: 0,
            minGoal: minGoal,
            maxGoal: maxGoal,
            status: ProjectStatus.Open,
            fundsClaimed: false
        });

        emit ProjectCreated(projectCount, title, msg.sender, minGoal, maxGoal);
        projectCount++;
    }

    function closeProject(uint256 projectId) external {
        ProjectInfo storage project = projects[projectId];
        require(msg.sender == project.owner || msg.sender == owner(), "Only owner can close");
        require(project.status == ProjectStatus.Open, "Project not open");

        // "при закрытии вне диапазона проект провален" 
        // Success only if: Min <= Total <= Max
        if (project.totalFundedValue >= project.minGoal && project.totalFundedValue <= project.maxGoal) {
            project.status = ProjectStatus.Successful;
        } else {
            project.status = ProjectStatus.Failed;
        }
        
        emit ProjectClosed(projectId, project.status);
    }

    function donate(
        uint256 projectId,
        address token,
        uint256 amount,
        uint256 valueInGoalCurrency 
    ) external {
        ProjectInfo storage project = projects[projectId];
        require(project.status == ProjectStatus.Open, "Project not open");
        require(allowedTokens[token], "Token not allowed");
        require(amount > 0, "Amount is zero");
        
        IERC20(token).transferFrom(msg.sender, address(this), amount);

        donations[projectId][msg.sender][token] += amount;
        projectTokenBalances[projectId][token] += amount;
        project.totalFundedValue += valueInGoalCurrency;
        
        // Reward is pending until success
        uint256 rewardAmount = valueInGoalCurrency / 10; 
        pendingRewards[projectId][msg.sender] += rewardAmount;

        emit Donated(msg.sender, projectId, token, amount, valueInGoalCurrency, rewardAmount);
    }

    function claimFunds(uint256 projectId, address token) external {
        ProjectInfo storage project = projects[projectId];
        require(msg.sender == project.owner, "Only project owner");
        require(project.status == ProjectStatus.Successful, "Project not successful");
        
        uint256 amount = projectTokenBalances[projectId][token];
        require(amount > 0, "No funds for this token");
        
        projectTokenBalances[projectId][token] = 0; // Prevent re-entrancy/double claim
        IERC20(token).transfer(msg.sender, amount);
        
        emit FundsClaimed(projectId, msg.sender, token, amount);
    }

    function refund(uint256 projectId, address token) external {
        ProjectInfo storage project = projects[projectId];
        require(project.status == ProjectStatus.Failed, "Project not failed");
        
        uint256 amount = donations[projectId][msg.sender][token];
        require(amount > 0, "Nothing to refund");
        
        donations[projectId][msg.sender][token] = 0;
        IERC20(token).transfer(msg.sender, amount);
        
        emit Refunded(projectId, msg.sender, token, amount);
    }

    function claimReward(uint256 projectId) external {
        ProjectInfo storage project = projects[projectId];
        require(project.status == ProjectStatus.Successful, "Project not successful");
        
        uint256 reward = pendingRewards[projectId][msg.sender];
        require(reward > 0, "No reward to claim");
        
        pendingRewards[projectId][msg.sender] = 0;
        rewardToken.mint(msg.sender, reward);
        
        emit RewardClaimed(projectId, msg.sender, reward);
    }
}
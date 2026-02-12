export const DEPLOYED_ADDRESSES = {
    CROWDFUNDING: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9",
    TK1: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    TK2: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
    RT: "0x5FbDB2315678afecb367f032d93F642f64180aa3"
};

export const PRICES = {
    TK1: 2,  // $2
    TK2: 10, // $10
    RT: 1    // $1
};

export const ERC20_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function decimals() view returns (uint8)",
    "function symbol() view returns (string)",
    "function transfer(address to, uint256 amount) returns (bool)"
];

// ABI Updated for new logic
export const CROWDFUNDING_ABI = [
    "function createProject(string title, uint256 minGoal, uint256 maxGoal, uint256 deadline)",
    "function closeProject(uint256 projectId)",
    "function donate(uint256 projectId, address token, uint256 amount, uint256 valueInGoalCurrency)",
    "function refund(uint256 projectId, address token)",
    "function claimFunds(uint256 projectId, address token)",
    "function claimReward(uint256 projectId)",
    "function projects(uint256) view returns (string title, address owner, uint256 totalFundedValue, uint256 minGoal, uint256 maxGoal, uint8 status, bool fundsClaimed, uint256 deadline)",
    "function projectCount() view returns (uint256)",
    "function projectTokenBalances(uint256 projectId, address token) view returns (uint256)",
    "function donations(uint256 projectId, address user, address token) view returns (uint256)",
    "function pendingRewards(uint256 projectId, address user) view returns (uint256)",
    "event ProjectCreated(uint256 indexed projectId, string title, address owner, uint256 minGoal, uint256 maxGoal, uint256 deadline)",
    "event ProjectClosed(uint256 indexed projectId, uint8 status)",
    "event Donated(address indexed user, uint256 indexed projectId, address token, uint256 amount, uint256 value, uint256 potentialReward)",
    "event Refunded(uint256 indexed projectId, address user, address token, uint256 amount)",
    "event FundsClaimed(uint256 indexed projectId, address owner, address token, uint256 amount)",
    "event RewardClaimed(uint256 indexed projectId, address user, uint256 amount)"
];
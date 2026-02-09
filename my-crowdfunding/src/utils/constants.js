// Вставьте сюда адреса из консоли Hardhat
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
    "function symbol() view returns (string)"
];

// ABI на основе вашего контракта
export const CROWDFUNDING_ABI = [
    "function createProject(string title)",
    "function donate(uint256 projectId, address token, uint256 amount, uint256 rewardAmount)",
    "function projects(uint256) view returns (string title, address owner, uint256 totalDonated, bool exists)",
    "function projectCount() view returns (uint256)",
    "event ProjectCreated(uint256 indexed projectId, string title, address owner)"
];
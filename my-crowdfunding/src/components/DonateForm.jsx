import { useState, useEffect } from "react";
import { ethers, parseUnits } from "ethers";
import { DEPLOYED_ADDRESSES, ERC20_ABI, CROWDFUNDING_ABI, PRICES } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";

import { toast } from "react-hot-toast";

export default function DonateForm({ projectId, onDonateSuccess }) {
    const { signer, account, updateBalance } = useBlockchain();

    const [token, setToken] = useState("TK1");
    const [amount, setAmount] = useState("");
    const [needsApproval, setNeedsApproval] = useState(false);
    const [insufficientBalance, setInsufficientBalance] = useState(false);
    const [loading, setLoading] = useState(false);

    // Расчет превью (USD и Reward)
    const usdValue = amount ? parseFloat(amount) * (token === "TK1" ? PRICES.TK1 : PRICES.TK2) : 0;
    const rewardValue = usdValue * 0.10; // 10%

    // Проверка Allowance и Balance
    useEffect(() => {
        if (!amount || !signer) {
            setInsufficientBalance(false);
            setNeedsApproval(false);
            return;
        }
        const checkStatus = async () => {
            try {
                const tokenAddr = token === "TK1" ? DEPLOYED_ADDRESSES.TK1 : DEPLOYED_ADDRESSES.TK2;
                const contract = new ethers.Contract(tokenAddr, ERC20_ABI, signer);

                // Проверка баланса
                const balance = await contract.balanceOf(account);
                const amountWei = parseUnits(amount, 18);
                const isInsufficient = balance < amountWei;
                setInsufficientBalance(isInsufficient);

                // Проверка allowance
                const allowed = await contract.allowance(account, DEPLOYED_ADDRESSES.CROWDFUNDING);
                setNeedsApproval(allowed < amountWei);
            } catch (e) { console.error(e); }
        };
        const timer = setTimeout(checkStatus, 500); // Debounce
        return () => clearTimeout(timer);
    }, [amount, token, signer, account]);

    const handleApprove = async () => {
        setLoading(true);
        try {
            const tokenAddr = token === "TK1" ? DEPLOYED_ADDRESSES.TK1 : DEPLOYED_ADDRESSES.TK2;
            const contract = new ethers.Contract(tokenAddr, ERC20_ABI, signer);
            const tx = await contract.approve(DEPLOYED_ADDRESSES.CROWDFUNDING, parseUnits(amount, 18));
            const toastId = toast.loading(`Approving ${token}...`);
            await tx.wait();
            toast.dismiss(toastId);
            toast.success("Approved!");
            setNeedsApproval(false);
        } catch (e) { toast.error(e.message || "Approval failed"); }
        setLoading(false);
    };

    const handleDonate = async () => {
        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tokenAddr = token === "TK1" ? DEPLOYED_ADDRESSES.TK1 : DEPLOYED_ADDRESSES.TK2;
            const amountWei = parseUnits(amount, 18);

            // ЭКОНОМИКА: (AmountWei * Price)
            const price = BigInt(token === "TK1" ? PRICES.TK1 : PRICES.TK2);
            const valueWei = amountWei * price;

            const tx = await cf.donate(projectId, tokenAddr, amountWei, valueWei);
            const toastId = toast.loading("Donating...");
            await tx.wait();
            toast.dismiss(toastId);

            setAmount("");
            updateBalance();
            if (onDonateSuccess) onDonateSuccess();
            toast.success("Donation successful!");
        } catch (e) { console.error(e); toast.error(e.reason || e.message); }
        setLoading(false);
    };

    return (
        <div style={{ marginTop: '16px', padding: '24px', background: 'rgba(30, 41, 59, 0.5)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <h4 style={{ margin: '0 0 16px', color: '#fff', fontSize: '1.1rem' }}>Support this Project</h4>

            <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '12px' }}>
                <select
                    value={token}
                    onChange={e => setToken(e.target.value)}
                    style={{ background: 'rgba(15, 23, 42, 0.8)' }}
                >
                    <option value="TK1">TK1 (${PRICES.TK1})</option>
                    <option value="TK2">TK2 (${PRICES.TK2})</option>
                </select>
                <input
                    type="number"
                    placeholder="Amount"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    style={{ marginTop: 0 }}
                />
            </div>

            {amount && (
                <div style={{
                    marginTop: '16px',
                    padding: '12px',
                    background: insufficientBalance ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                    borderRadius: '8px',
                    border: insufficientBalance ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(59, 130, 246, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    fontSize: '0.9rem'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#94a3b8' }}>Est. Value: <span style={{ color: 'white' }}>${usdValue.toFixed(2)}</span></span>
                        <span style={{ color: '#94a3b8' }}>Reward: <span style={{ color: '#eab308', fontWeight: 'bold' }}>{rewardValue.toFixed(2)} RT</span></span>
                    </div>
                    {insufficientBalance && (
                        <div style={{ color: '#f87171', fontSize: '0.85rem', fontWeight: '500', textAlign: 'center', borderTop: '1px solid rgba(239, 68, 68, 0.2)', paddingTop: '8px', marginTop: '4px' }}>
                            ⚠️ Insufficient {token} balance
                        </div>
                    )}
                </div>
            )}

            <button
                className={`btn ${needsApproval ? (insufficientBalance ? 'btn-secondary' : 'btn-secondary') : 'btn-primary'}`}
                style={{
                    width: '100%',
                    marginTop: '16px',
                    padding: '12px',
                    opacity: insufficientBalance ? 0.6 : 1,
                    cursor: insufficientBalance ? 'not-allowed' : 'pointer'
                }}
                disabled={loading || !amount || insufficientBalance}
                onClick={needsApproval ? handleApprove : handleDonate}
            >
                {loading ? (
                    <>
                        <span className="spinner" style={{ width: '16px', height: '16px', border: '2px solid white', borderTop: '2px solid transparent' }}></span>
                        Processing...
                    </>
                ) : insufficientBalance ? "Insufficient Balance" : needsApproval ? `Approve ${token}` : "Donate Now"}
            </button>
        </div>
    );
}
import { useState, useEffect } from "react";
import { ethers, parseUnits } from "ethers";
import { DEPLOYED_ADDRESSES, ERC20_ABI, CROWDFUNDING_ABI, PRICES } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";

export default function DonateForm({ projectId, onDonateSuccess }) {
    const { signer, account, updateBalance } = useBlockchain();

    const [token, setToken] = useState("TK1");
    const [amount, setAmount] = useState("");
    const [needsApproval, setNeedsApproval] = useState(false);
    const [loading, setLoading] = useState(false);

    // Расчет превью (USD и Reward)
    const usdValue = amount ? parseFloat(amount) * (token === "TK1" ? PRICES.TK1 : PRICES.TK2) : 0;
    const rewardValue = usdValue * 0.10; // 10%

    // Проверка Allowance
    useEffect(() => {
        if (!amount || !signer) return;
        const checkAllowance = async () => {
            try {
                const tokenAddr = token === "TK1" ? DEPLOYED_ADDRESSES.TK1 : DEPLOYED_ADDRESSES.TK2;
                const contract = new ethers.Contract(tokenAddr, ERC20_ABI, signer);
                const allowed = await contract.allowance(account, DEPLOYED_ADDRESSES.CROWDFUNDING);
                const amountWei = parseUnits(amount, 18);
                setNeedsApproval(allowed < amountWei);
            } catch (e) { console.error(e); }
        };
        const timer = setTimeout(checkAllowance, 500); // Debounce
        return () => clearTimeout(timer);
    }, [amount, token, signer, account]);

    const handleApprove = async () => {
        setLoading(true);
        try {
            const tokenAddr = token === "TK1" ? DEPLOYED_ADDRESSES.TK1 : DEPLOYED_ADDRESSES.TK2;
            const contract = new ethers.Contract(tokenAddr, ERC20_ABI, signer);
            const tx = await contract.approve(DEPLOYED_ADDRESSES.CROWDFUNDING, parseUnits(amount, 18));
            await tx.wait();
            setNeedsApproval(false);
        } catch (e) { alert(e.message); }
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
            await tx.wait();

            setAmount("");
            updateBalance();
            if (onDonateSuccess) onDonateSuccess();
            alert("Donation successful!");
        } catch (e) { console.error(e); alert(e.reason || e.message); }
        setLoading(false);
    };

    return (
        <div style={{ marginTop: '15px', padding: '15px', background: '#f8fafc', borderRadius: '6px' }}>
            <h4>Donate to Project #{projectId}</h4>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px' }}>
                <select value={token} onChange={e => setToken(e.target.value)}>
                    <option value="TK1">TK1 (${PRICES.TK1})</option>
                    <option value="TK2">TK2 (${PRICES.TK2})</option>
                </select>
                <input
                    type="number" placeholder="Amount" value={amount}
                    onChange={e => setAmount(e.target.value)}
                />
            </div>

            {amount && (
                <p style={{ fontSize: '0.9em', color: '#64748b' }}>
                    Value: ${usdValue.toFixed(2)} → Potential Reward: <strong>{rewardValue.toFixed(2)} RT</strong>
                </p>
            )}

            <button
                className={`btn ${needsApproval ? 'btn-secondary' : 'btn-primary'}`}
                style={{ width: '100%', marginTop: '10px' }}
                disabled={loading || !amount}
                onClick={needsApproval ? handleApprove : handleDonate}
            >
                {loading ? "Processing..." : needsApproval ? `Approve ${token}` : "Donate"}
            </button>
        </div>
    );
}
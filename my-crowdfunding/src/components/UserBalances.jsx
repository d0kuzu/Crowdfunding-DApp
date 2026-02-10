import { useState, useEffect } from "react";
import { ethers, formatUnits } from "ethers";
import { DEPLOYED_ADDRESSES, ERC20_ABI } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";

export default function UserBalances() {
    const { signer, account } = useBlockchain();
    const [balances, setBalances] = useState([]);

    useEffect(() => {
        if (!account || !signer) return;

        const loadBalances = async () => {
            const tokens = [
                { symbol: "TK1", address: DEPLOYED_ADDRESSES.TK1 },
                { symbol: "TK2", address: DEPLOYED_ADDRESSES.TK2 },
                { symbol: "RT", address: DEPLOYED_ADDRESSES.RT }
            ];

            const loaded = [];
            for (let t of tokens) {
                try {
                    const contract = new ethers.Contract(t.address, ERC20_ABI, signer);
                    const bal = await contract.balanceOf(account);
                    loaded.push({ symbol: t.symbol, balance: formatUnits(bal, 18) });
                } catch (e) {
                    console.error("Error loading balance for", t.symbol, e);
                    loaded.push({ symbol: t.symbol, balance: "Error" });
                }
            }
            setBalances(loaded);
        };

        loadBalances();
        // Можно добавить таймер или событие блока для обновления, но пока оставим при загрузке/смене аккаунта
    }, [account, signer]);

    if (!account) return null;

    return (
        <div className="glass-panel" style={{ padding: '20px', marginBottom: '32px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', color: 'var(--text-muted)' }}>My Balances</h3>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {balances.map(b => (
                    <div key={b.symbol} style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        padding: '12px 20px',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span style={{ fontWeight: '700', color: 'var(--primary-neon)' }}>{b.symbol}</span>
                        <span style={{ color: 'white', fontFamily: 'monospace', fontSize: '1.1em' }}>
                            {parseFloat(b.balance).toFixed(2)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

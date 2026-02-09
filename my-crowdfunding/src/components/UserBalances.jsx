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
        <div className="card" style={{ marginBottom: '20px' }}>
            <h3>My Balances</h3>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                {balances.map(b => (
                    <div key={b.symbol} style={{
                        background: '#f8fafc',
                        padding: '10px 15px',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                    }}>
                        <span style={{ fontWeight: 'bold' }}>{b.symbol}:</span> {b.balance}
                    </div>
                ))}
            </div>
        </div>
    );
}

import { useState, useEffect } from "react";
import { ethers, formatUnits } from "ethers";
import { useBlockchain } from "../context/BlockchainContext";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";

export default function Notifications() {
    const { signer, account } = useBlockchain();
    const [logs, setLogs] = useState([]);
    const [show, setShow] = useState(false);
    const [unread, setUnread] = useState(0);

    const addLog = (msg) => {
        setLogs(prev => [{ msg, time: new Date().toLocaleTimeString() }, ...prev]);
        setUnread(p => p + 1);
    };

    useEffect(() => {
        if (!signer || !account) return;

        const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);

        // 1. Someone donated to YOUR project
        // Event Donated(user, projectId, token, amount, value, reward)
        const onDonated = async (user, projectId, token, amount, value, reward, event) => {
            if (user.toLowerCase() === account.toLowerCase()) return; // Ignore self (though impossible now)

            // Check if I am the owner of projectId
            try {
                const p = await cf.projects(projectId);
                if (p.owner.toLowerCase() === account.toLowerCase()) {
                    addLog(`New Donation! Project #${projectId} received ${formatUnits(amount, 18)} tokens.`);
                }
            } catch (e) { console.error(e); }
        };

        // 2. Project Closed - Notify if I donated to it
        // Event ProjectClosed(projectId, status)
        const onClosed = async (projectId, status, event) => {
            try {
                // Check if I donated
                const donatedTK1 = await cf.donations(projectId, account, DEPLOYED_ADDRESSES.TK1);
                const donatedTK2 = await cf.donations(projectId, account, DEPLOYED_ADDRESSES.TK2); // hardcoded for demo

                if (donatedTK1 > 0n || donatedTK2 > 0n) {
                    const statusText = Number(status) === 1 ? "SUCCESS" : "FAILED";
                    let msg = `Project #${projectId} finished: ${statusText}.`;

                    if (Number(status) === 1) {
                        msg += " You received Reward Tokens! Check 'My Investments' to claim.";
                    } else {
                        msg += ` Returns: ${formatUnits(donatedTK1, 18)} TK1, ${formatUnits(donatedTK2, 18)} TK2. Check 'My Investments' to refund.`;
                    }
                    addLog(msg);
                }
            } catch (e) { console.error(e); }
        };

        cf.on("Donated", onDonated);
        cf.on("ProjectClosed", onClosed);

        return () => {
            cf.removeAllListeners("Donated");
            cf.removeAllListeners("ProjectClosed");
        };
    }, [signer, account]);

    return (
        <div style={{ position: 'relative', display: 'inline-block', marginLeft: '20px' }}>
            <button onClick={() => { setShow(!show); setUnread(0); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5em' }}>
                🔔 {unread > 0 && <span style={{ position: 'absolute', top: -5, right: -5, background: 'red', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '0.6em' }}>{unread}</span>}
            </button>

            {show && (
                <div style={{
                    position: 'absolute', right: 0, top: '40px', width: '350px',
                    background: 'white', border: '1px solid #ddd', borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1000, maxHeight: '400px', overflowY: 'auto'
                }}>
                    <h5 style={{ padding: '10px', borderBottom: '1px solid #eee', margin: 0, background: '#f8f9fa' }}>Notifications</h5>
                    {logs.length === 0 ? <p style={{ padding: '15px', color: '#888', textAlign: 'center' }}>No new notifications</p> : (
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {logs.map((L, i) => (
                                <li key={i} style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: '0.9em' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '0.8em', color: '#aaa', marginBottom: '4px' }}>{L.time}</div>
                                    {L.msg}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}

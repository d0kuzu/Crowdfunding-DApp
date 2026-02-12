import { useState, useEffect } from "react";
import { ethers, formatUnits } from "ethers";
import { useBlockchain } from "../context/BlockchainContext";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI, PRICES } from "../utils/constants";

import { toast } from "react-hot-toast";

export default function MyProjects() {
    const { signer, account } = useBlockchain();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadMyProjects = async () => {
        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const count = await cf.projectCount();
            const myProjs = [];
            for (let i = 0; i < count; i++) {
                const p = await cf.projects(i);
                if (p.owner.toLowerCase() === account.toLowerCase()) {
                    let tk1Bal = 0n;
                    let tk2Bal = 0n;

                    if (Number(p.status) === 1) { // Successful
                        tk1Bal = await cf.projectTokenBalances(i, DEPLOYED_ADDRESSES.TK1);
                        tk2Bal = await cf.projectTokenBalances(i, DEPLOYED_ADDRESSES.TK2);
                    }

                    myProjs.push({
                        id: i,
                        title: p.title,
                        owner: p.owner,
                        totalFundedValue: p.totalFundedValue,
                        minGoal: p.minGoal,
                        maxGoal: p.maxGoal,
                        status: Number(p.status),
                        fundsClaimed: p.fundsClaimed,
                        tk1Balance: tk1Bal,
                        tk2Balance: tk2Bal,
                        deadline: Number(p.deadline)
                    });
                }
            }
            setProjects(myProjs);
        } catch (e) {
            console.error(e);
            toast.error("Failed to load projects");
        }
        setLoading(false);
    };

    useEffect(() => {
        if (!signer) return;
        loadMyProjects();
    }, [signer, account]);

    const handleClose = async (id) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.closeProject(id);
            const toastId = toast.loading("Closing project...");
            await tx.wait();
            toast.dismiss(toastId);
            toast.success("Project Closed");
            loadMyProjects();
        } catch (e) { toast.error(e.reason || e.message); }
    };

    const handleClaim = async (id, tokenAddr) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.claimFunds(id, tokenAddr);
            const toastId = toast.loading("Claiming funds...");
            await tx.wait();
            toast.dismiss(toastId);
            toast.success("Funds Claimed!");
            loadMyProjects();
        } catch (e) { toast.error(e.reason || e.message); }
    };

    const getStatusBadge = (status) => {
        const styles = {
            1: { bg: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', text: 'Success', border: 'rgba(34, 197, 94, 0.4)' },
            2: { bg: 'rgba(239, 68, 68, 0.2)', color: '#f87171', text: 'Failed', border: 'rgba(239, 68, 68, 0.4)' },
            0: { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', text: 'Open', border: 'rgba(59, 130, 246, 0.4)' },
            3: { bg: 'rgba(255, 255, 255, 0.1)', color: '#94a3b8', text: 'Expired', border: 'rgba(255, 255, 255, 0.2)' }
        }[status] || { bg: 'gray', color: 'white', text: 'Unknown' };

        return (
            <span style={{
                background: styles.bg,
                color: styles.color,
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: '600',
                border: `1px solid ${styles.border}`,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
            }}>
                {styles.text}
            </span>
        );
    };

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', paddingTop: '40px', paddingBottom: '60px' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '32px' }}>My Projects</h2>

            {loading ? <p>Loading projects...</p> : (
                projects.length === 0 ? <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>No projects found.</div> : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                        {projects.map(p => {
                            const raised = parseFloat(formatUnits(p.totalFundedValue, 18));
                            const min = parseFloat(formatUnits(p.minGoal, 18));
                            const max = parseFloat(formatUnits(p.maxGoal, 18));
                            const progress = Math.min((raised / max) * 100, 100);

                            const hasTk1 = p.tk1Balance > 0n;
                            const hasTk2 = p.tk2Balance > 0n;
                            const anyFundsRemaining = hasTk1 || hasTk2;

                            const now = Math.floor(Date.now() / 1000);
                            const isExpired = p.deadline > 0 && p.deadline < now;
                            const effectiveStatus = (p.status === 0 && isExpired) ? 3 : p.status;
                            const deadlineDate = p.deadline > 0 ? new Date(p.deadline * 1000).toLocaleString() : "No deadline";

                            return (
                                <div key={p.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', opacity: isExpired && p.status === 0 ? 0.7 : 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                        <span style={{ color: '#64748b', fontSize: '0.9rem', mono: true }}>#{p.id}</span>
                                        {getStatusBadge(effectiveStatus)}
                                    </div>

                                    <h3 style={{ fontSize: '1.5rem', marginBottom: '8px', lineHeight: '1.3' }}>{p.title}</h3>
                                    <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '24px' }}>
                                        Deadline: <span style={{ color: isExpired && p.status === 0 ? '#f87171' : '#cbd5e1' }}>{deadlineDate}</span>
                                    </p>

                                    <div style={{ marginTop: 'auto' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                                            <span style={{ color: '#fff' }}>${raised.toFixed(2)}</span>
                                            <span style={{ color: '#94a3b8' }}>Goal: ${max.toFixed(2)}</span>
                                        </div>

                                        <div style={{
                                            width: '100%',
                                            height: '6px',
                                            background: 'rgba(255,255,255,0.1)',
                                            borderRadius: '3px',
                                            overflow: 'hidden',
                                            marginBottom: '20px',
                                            position: 'relative'
                                        }}>
                                            <div style={{
                                                width: `${progress}%`,
                                                height: '100%',
                                                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                                                borderRadius: '3px',
                                                transition: 'width 1s ease-in-out'
                                            }}></div>
                                            {/* Min Goal Marker - approximated position */}
                                            <div style={{
                                                position: 'absolute',
                                                left: `${Math.min((min / max) * 100, 100)}%`,
                                                top: '-2px',
                                                bottom: '-2px',
                                                width: '2px',
                                                background: '#eab308'
                                            }} title={`Min Goal: $${min}`}></div>
                                        </div>

                                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px', marginTop: '16px' }}>
                                            {Number(p.status) === 0 && !isExpired && (
                                                <button
                                                    className="btn btn-secondary"
                                                    onClick={() => handleClose(p.id)}
                                                    style={{ width: '100%' }}
                                                >
                                                    {p.totalFundedValue >= p.minGoal ? "Close Project" : "Close Project Early"}
                                                </button>
                                            )}

                                            {Number(p.status) === 1 && (
                                                <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                                                    <p style={{ margin: '0 0 12px 0', fontWeight: 'bold', color: '#4ade80', textAlign: 'center' }}>
                                                        {anyFundsRemaining ? "Project Successful!" : "All Funds Claimed!"}
                                                    </p>
                                                    <div style={{ display: 'grid', gap: '10px' }}>
                                                        {hasTk1 && (
                                                            <button className="btn btn-primary" onClick={() => handleClaim(p.id, DEPLOYED_ADDRESSES.TK1)}>
                                                                Claim TK1 Funds ({formatUnits(p.tk1Balance, 18)})
                                                            </button>
                                                        )}
                                                        {hasTk2 && (
                                                            <button className="btn btn-primary" onClick={() => handleClaim(p.id, DEPLOYED_ADDRESSES.TK2)}>
                                                                Claim TK2 Funds ({formatUnits(p.tk2Balance, 18)})
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {Number(p.status) === 0 && isExpired && (
                                                <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', textAlign: 'center' }}>
                                                    <p style={{ color: '#94a3b8', margin: 0 }}>
                                                        Funding Period Expired.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )
            )}
        </div>
    );
}

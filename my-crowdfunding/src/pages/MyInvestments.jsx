import { useState, useEffect } from "react";
import { ethers, formatUnits } from "ethers";
import { useBlockchain } from "../context/BlockchainContext";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import DonateForm from "../components/DonateForm";

import { toast } from "react-hot-toast";

export default function MyInvestments() {
    const { signer, account } = useBlockchain();
    const [investments, setInvestments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeDonateId, setActiveDonateId] = useState(null);

    const loadInvestments = async () => {
        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const count = await cf.projectCount();
            const invs = [];
            for (let i = 0; i < count; i++) {
                const donatedTK1 = await cf.donations(i, account, DEPLOYED_ADDRESSES.TK1);
                const donatedTK2 = await cf.donations(i, account, DEPLOYED_ADDRESSES.TK2);

                if (donatedTK1 > 0n || donatedTK2 > 0n) {
                    const p = await cf.projects(i);
                    const pendingReward = await cf.pendingRewards(i, account);

                    invs.push({
                        id: i,
                        title: p.title,
                        owner: p.owner,
                        totalFundedValue: p.totalFundedValue,
                        minGoal: p.minGoal,
                        maxGoal: p.maxGoal,
                        status: Number(p.status),
                        fundsClaimed: p.fundsClaimed,
                        donatedTK1,
                        donatedTK2,
                        pendingReward,
                        deadline: Number(p.deadline)
                    });
                }
            }
            setInvestments(invs);
        } catch (e) {
            console.error(e);
            toast.error("Failed to load investments");
        }
        setLoading(false);
    };

    useEffect(() => {
        if (!signer) return;
        loadInvestments();
    }, [signer, account]);

    const handleRefund = async (id, tokenAddr) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.refund(id, tokenAddr);
            const toastId = toast.loading("Processing refund...");
            await tx.wait();
            toast.dismiss(toastId);
            toast.success("Refunded successfully!");
            loadInvestments();
        } catch (e) { toast.error(e.reason || e.message); }
    };

    const handleClaimReward = async (id) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.claimReward(id);
            const toastId = toast.loading("Claiming reward...");
            await tx.wait();
            toast.dismiss(toastId);
            toast.success("Reward Claimed!");
            loadInvestments();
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
            <h2 style={{ fontSize: '2.5rem', marginBottom: '32px' }}>My Investments</h2>
            {loading ? <p>Loading investments...</p> : (
                investments.length === 0 ? <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>No investments found.</div> : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                        {investments.map((p) => {
                            const raised = parseFloat(formatUnits(p.totalFundedValue, 18));
                            const max = parseFloat(formatUnits(p.maxGoal, 18));
                            const progress = Math.min((raised / max) * 100, 100);

                            const now = Math.floor(Date.now() / 1000);
                            const isExpired = p.deadline > 0 && p.deadline < now;
                            const effectiveStatus = (p.status === 0 && isExpired) ? 3 : p.status;
                            const deadlineDate = p.deadline > 0 ? new Date(p.deadline * 1000).toLocaleString() : "No deadline";

                            return (
                                <div key={p.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                        <span style={{ color: '#64748b', fontSize: '0.9rem', mono: true }}>#{p.id}</span>
                                        {getStatusBadge(effectiveStatus)}
                                    </div>

                                    <h3 style={{ fontSize: '1.5rem', marginBottom: '8px', lineHeight: '1.3' }}>{p.title}</h3>
                                    <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '8px' }}>
                                        Deadline: <span style={{ color: isExpired && p.status === 0 ? '#f87171' : '#cbd5e1' }}>{deadlineDate}</span>
                                    </p>
                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '24px', wordBreak: 'break-all' }}>
                                        Owner: <span style={{ color: '#60a5fa' }}>{p.owner.slice(0, 6)}...{p.owner.slice(-4)}</span>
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
                                            marginBottom: '20px'
                                        }}>
                                            <div style={{
                                                width: `${progress}%`,
                                                height: '100%',
                                                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                                                borderRadius: '3px',
                                                transition: 'width 1s ease-in-out'
                                            }}></div>
                                        </div>

                                        {/* User Investment Info */}
                                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
                                            <h5 style={{ margin: '0 0 8px 0', color: '#60a5fa', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Your Contribution</h5>
                                            <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
                                                {p.donatedTK1 > 0n && <span><strong>TK1:</strong> {formatUnits(p.donatedTK1, 18)}</span>}
                                                {p.donatedTK2 > 0n && <span><strong>TK2:</strong> {formatUnits(p.donatedTK2, 18)}</span>}
                                            </div>
                                        </div>

                                        {/* Actions based on Status */}
                                        {p.status === 0 && !isExpired && (
                                            <>
                                                <button
                                                    className={`btn ${activeDonateId === p.id ? 'btn-secondary' : 'btn-primary'}`}
                                                    style={{ width: '100%' }}
                                                    onClick={() => setActiveDonateId(activeDonateId === p.id ? null : p.id)}
                                                >
                                                    {activeDonateId === p.id ? "Cancel" : "Donate More"}
                                                </button>
                                                {activeDonateId === p.id && (
                                                    <div className="animate-fade-in" style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px' }}>
                                                        <DonateForm projectId={p.id} onDonateSuccess={loadInvestments} />
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {p.status === 0 && isExpired && (
                                            <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', textAlign: 'center' }}>
                                                <p style={{ color: '#94a3b8', margin: 0 }}>
                                                    Funding Period Expired.
                                                </p>
                                            </div>
                                        )}

                                        {p.status === 2 && ( // Failed
                                            <div style={{ textAlign: 'center' }}>
                                                <p style={{ color: '#f87171', fontWeight: 'bold', marginBottom: '12px' }}>Project Failed. Refund Available.</p>
                                                <div style={{ display: 'grid', gap: '8px' }}>
                                                    {p.donatedTK1 > 0n && <button className="btn btn-secondary" onClick={() => handleRefund(p.id, DEPLOYED_ADDRESSES.TK1)}>Refund TK1</button>}
                                                    {p.donatedTK2 > 0n && <button className="btn btn-secondary" onClick={() => handleRefund(p.id, DEPLOYED_ADDRESSES.TK2)}>Refund TK2</button>}
                                                </div>
                                            </div>
                                        )}

                                        {p.status === 1 && ( // Success
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ marginBottom: '16px' }}>
                                                    {p.pendingReward > 0n ? (
                                                        <>
                                                            <p style={{ color: '#eab308' }}>Reward Available: <strong>{formatUnits(p.pendingReward, 18)} RT</strong></p>
                                                            <button className="btn btn-primary" onClick={() => handleClaimReward(p.id)} style={{ width: '100%' }}>Claim Rewards</button>
                                                        </>
                                                    ) : (
                                                        <p style={{ color: '#4ade80' }}>All rewards claimed.</p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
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

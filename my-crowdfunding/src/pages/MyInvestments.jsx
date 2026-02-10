import { useState, useEffect } from "react";
import { ethers, formatUnits } from "ethers";
import { useBlockchain } from "../context/BlockchainContext";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import DonateForm from "../components/DonateForm";

export default function MyInvestments() {
    const { signer, account } = useBlockchain();
    const [investments, setInvestments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeDonateId, setActiveDonateId] = useState(null);

    useEffect(() => {
        if (!signer) return;
        loadInvestments();
    }, [signer, account]);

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

                    // Explicit mapping to avoid spread issues with Ethers Result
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
                        pendingReward
                    });
                }
            }
            setInvestments(invs);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    const handleRefund = async (id, tokenAddr) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.refund(id, tokenAddr);
            await tx.wait();
            alert("Refunded!");
            loadInvestments();
        } catch (e) { alert(e.reason || e.message); }
    };

    const handleClaimReward = async (id) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.claimReward(id);
            await tx.wait();
            alert("Reward Claimed!");
            loadInvestments();
        } catch (e) { alert(e.reason || e.message); }
    };

    const getStatusBadge = (status) => {
        if (status === 1) return <span className="badge badge-success">Success</span>;
        if (status === 2) return <span className="badge badge-failure">Failed</span>;
        return <span className="badge badge-active">Open</span>;
    };

    return (
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '20px' }}>
            <h2>My Investments</h2>
            {loading ? <p>Loading investments...</p> : (
                investments.length === 0 ? <p>No investments found.</p> : (
                    <div style={{ display: 'grid', gap: '20px' }}>
                        {investments.map((p) => {
                            const raised = parseFloat(formatUnits(p.totalFundedValue, 18));
                            const max = parseFloat(formatUnits(p.maxGoal, 18));
                            const progress = Math.min((raised / max) * 100, 100);

                            return (
                                <div key={p.id} className="card" style={{ padding: '20px', border: '1px solid #eee', borderRadius: '8px', background: 'white' }}>
                                    {/* Header similar to Home */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <h3 style={{ margin: '0' }}>#{p.id} {p.title}</h3>
                                                {getStatusBadge(p.status)}
                                            </div>
                                            <p style={{ color: '#64748b', fontSize: '0.9em', marginTop: '5px' }}>By: {p.owner}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ margin: 0, fontWeight: 'bold' }}>Total Raised: ${raised.toFixed(2)}</p>
                                            <p style={{ margin: 0, fontSize: '0.8em', color: '#666' }}>Goal: ${max.toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div style={{ width: '100%', height: '8px', background: '#bfdbfe', borderRadius: '4px', margin: '15px 0' }}>
                                        <div style={{ width: `${progress}%`, height: '100%', background: '#2563eb', borderRadius: '4px' }}></div>
                                    </div>

                                    {/* User Investment Info */}
                                    <div style={{ background: '#f0f9ff', padding: '10px', borderRadius: '6px', marginBottom: '15px' }}>
                                        <h5 style={{ margin: '0 0 5px 0', color: '#0369a1' }}>Your Contribution</h5>
                                        <p style={{ margin: 0 }}>
                                            {p.donatedTK1 > 0n && <span style={{ marginRight: '10px' }}>TK1: {formatUnits(p.donatedTK1, 18)}</span>}
                                            {p.donatedTK2 > 0n && <span>TK2: {formatUnits(p.donatedTK2, 18)}</span>}
                                        </p>
                                    </div>

                                    {/* Actions based on Status */}
                                    {p.status === 0 && (
                                        <>
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => setActiveDonateId(activeDonateId === p.id ? null : p.id)}
                                            >
                                                {activeDonateId === p.id ? "Cancel" : "Donate More"}
                                            </button>
                                            {activeDonateId === p.id && (
                                                <DonateForm projectId={p.id} onDonateSuccess={loadInvestments} />
                                            )}
                                        </>
                                    )}

                                    {p.status === 2 && ( // Failed
                                        <div>
                                            <p style={{ color: 'red', fontWeight: 'bold' }}>Project Failed. You can refund your tokens.</p>
                                            {p.donatedTK1 > 0n && <button className="btn btn-warning" onClick={() => handleRefund(p.id, DEPLOYED_ADDRESSES.TK1)}>Refund TK1</button>}
                                            {' '}
                                            {p.donatedTK2 > 0n && <button className="btn btn-warning" onClick={() => handleRefund(p.id, DEPLOYED_ADDRESSES.TK2)}>Refund TK2</button>}
                                        </div>
                                    )}

                                    {p.status === 1 && ( // Success
                                        <div>
                                            <p style={{ color: 'green', fontWeight: 'bold' }}>Project Successful!</p>
                                            {p.pendingReward > 0n ? (
                                                <>
                                                    <p>You earned: {formatUnits(p.pendingReward, 18)} RT</p>
                                                    <button className="btn btn-success" onClick={() => handleClaimReward(p.id)}>Claim Rewards</button>
                                                </>
                                            ) : (
                                                <p>Rewards claimed.</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )
            )}
        </div>
    );
}

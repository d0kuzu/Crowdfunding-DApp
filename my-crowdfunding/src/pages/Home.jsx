import { useEffect, useState } from "react";
import { ethers, formatUnits } from "ethers";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";
import DonateForm from "../components/DonateForm";
import UserBalances from "../components/UserBalances";

export default function Home() {
    const { signer, account } = useBlockchain();
    const [projects, setProjects] = useState([]);
    const [activeDonateId, setActiveDonateId] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadProjects = async () => {
        if (!window.ethereum) return;
        const provider = new ethers.BrowserProvider(window.ethereum);
        const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, provider);

        try {
            const count = await cf.projectCount();
            const list = [];
            for (let i = 0; i < count; i++) {
                const p = await cf.projects(i);
                // Struct: title, owner, totalFundedValue, minGoal, maxGoal, status, fundsClaimed
                // Status: 0=Open, 1=Success, 2=Failed
                // Check if we should filter? User said "All projects" probably.
                list.push({
                    id: i,
                    title: p.title,
                    owner: p.owner,
                    totalFundedValue: p.totalFundedValue,
                    minGoal: p.minGoal,
                    maxGoal: p.maxGoal,
                    status: Number(p.status)
                });
            }
            setProjects(list);
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    useEffect(() => { loadProjects(); }, []);

    const getStatusBadge = (status) => {
        if (status === 1) return <span className="badge badge-success">Success</span>;
        if (status === 2) return <span className="badge badge-failure">Failed</span>;
        return <span className="badge badge-active">Open</span>;
    };

    return (
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '20px' }}>
            <UserBalances />

            <h1 style={{ marginBottom: '20px' }}>Explore Projects</h1>

            {loading && <p>Loading projects...</p>}

            {!loading && projects.length === 0 && <p>No projects yet.</p>}

            {projects.map(p => {
                const raised = parseFloat(formatUnits(p.totalFundedValue, 18));
                const min = parseFloat(formatUnits(p.minGoal, 18));
                const max = parseFloat(formatUnits(p.maxGoal, 18));
                const progress = Math.min((raised / max) * 100, 100);

                return (
                    <div key={p.id} className="card" style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <h3 style={{ margin: '0' }}>#{p.id} {p.title}</h3>
                                    {getStatusBadge(p.status)}
                                </div>
                                <p style={{ color: '#64748b', fontSize: '0.9em', marginTop: '5px' }}>By: {p.owner}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '1.1em' }}>${raised.toFixed(2)}</p>
                                <p style={{ margin: 0, fontSize: '0.8em', color: '#666' }}>of ${max.toFixed(2)} Goal</p>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div style={{ width: '100%', height: '8px', background: '#bfdbfe', borderRadius: '4px', margin: '15px 0', position: 'relative' }}>
                            <div style={{ width: `${progress}%`, height: '100%', background: '#2563eb', borderRadius: '4px' }}></div>
                            {/* Min Goal Marker */}
                            <div style={{ position: 'absolute', left: `${Math.min((min / max) * 100, 100)}%`, top: '-5px', width: '2px', height: '18px', background: '#eab308' }} title={`Min Goal: $${min}`}></div>
                        </div>
                        <p style={{ fontSize: '0.8em', color: '#666' }}>Min Goal: ${min}</p>

                        {p.status === 0 && ( /* Only allow donate if Open */
                            <div style={{ marginTop: '15px' }}>
                                {account ? (
                                    <>
                                        <button
                                            className="btn btn-primary"
                                            style={{ width: '100%' }}
                                            onClick={() => setActiveDonateId(activeDonateId === p.id ? null : p.id)}
                                        >
                                            {activeDonateId === p.id ? "Cancel" : "Back this Project"}
                                        </button>

                                        {activeDonateId === p.id && (
                                            <DonateForm projectId={p.id} onDonateSuccess={loadProjects} />
                                        )}
                                    </>
                                ) : (
                                    <p style={{ color: '#eab308', fontSize: '0.9em' }}>Connect wallet to donate</p>
                                )}
                            </div>
                        )}

                        {p.status !== 0 && (
                            <p style={{ marginTop: '15px', color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                                This project is closed.
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
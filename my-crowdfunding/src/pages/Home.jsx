import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
                list.push({
                    id: i,
                    title: p.title,
                    owner: p.owner,
                    totalFundedValue: p.totalFundedValue,
                    minGoal: p.minGoal,
                    maxGoal: p.maxGoal,
                    status: Number(p.status),
                    deadline: Number(p.deadline)
                });
            }
            setProjects(list.reverse()); // Show newest first
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    useEffect(() => { loadProjects(); }, []);

    useEffect(() => {
        if (!loading) {
            const savedScroll = sessionStorage.getItem('scrollPosition');
            if (savedScroll) {
                window.scrollTo(0, parseInt(savedScroll));
                sessionStorage.removeItem('scrollPosition');
            }
        }
    }, [loading]);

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
        <div className="container animate-fade-in" style={{ paddingBottom: '60px' }}>

            {/* Hero Section */}
            <div style={{ textAlign: 'center', margin: '40px 0 60px' }}>
                <h1 style={{
                    fontSize: '3.5rem',
                    fontWeight: '800',
                    marginBottom: '16px',
                    background: 'linear-gradient(to right, #60a5fa, #c084fc)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.02em'
                }}>
                    Fund the Future
                </h1>
                <p style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: '600px', margin: '0 auto' }}>
                    Discover and support innovative projects powered by blockchain technology.
                </p>

                {!account && (
                    <div style={{ marginTop: '32px' }}>
                        <button className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
                            Start Exploring
                        </button>
                    </div>
                )}
            </div>

            <UserBalances />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '2rem' }}>Featured Projects</h2>
                <div style={{ color: '#94a3b8' }}>Showing {projects.length} projects</div>
            </div>

            {loading && (
                <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                    <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
                    Loading blockchain data...
                </div>
            )}

            {!loading && projects.length === 0 && (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '60px' }}>
                    <p style={{ fontSize: '1.2rem', color: '#94a3b8' }}>No projects have been created yet.</p>
                    <Link to="/create" className="btn btn-primary" style={{ marginTop: '20px', display: 'inline-block', textDecoration: 'none' }}>
                        Be the First
                    </Link>
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '24px'
            }}>
                {projects.map(p => {
                    const raised = parseFloat(formatUnits(p.totalFundedValue, 18));
                    const min = parseFloat(formatUnits(p.minGoal, 18));
                    const max = parseFloat(formatUnits(p.maxGoal, 18));
                    const progress = Math.min((raised / max) * 100, 100);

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
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '8px', wordBreak: 'break-all' }}>
                                Owner: <span style={{ color: '#60a5fa' }}>{p.owner.slice(0, 6)}...{p.owner.slice(-4)}</span>
                            </p>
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

                                {p.status === 0 && !isExpired ? (
                                    <div style={{ marginTop: '15px' }}>
                                        {account && p.owner.toLowerCase() === account.toLowerCase() ? (
                                            <div style={{
                                                padding: '12px',
                                                background: 'rgba(255,255,255,0.05)',
                                                borderRadius: '8px',
                                                textAlign: 'center',
                                                color: '#94a3b8',
                                                fontSize: '0.9rem'
                                            }}>
                                                Your Project
                                            </div>
                                        ) : (
                                            <>
                                                <button
                                                    className={`btn ${activeDonateId === p.id ? 'btn-secondary' : 'btn-primary'}`}
                                                    style={{ width: '100%' }}
                                                    onClick={() => setActiveDonateId(activeDonateId === p.id ? null : p.id)}
                                                >
                                                    {activeDonateId === p.id ? "Cancel" : "Back this Project"}
                                                </button>

                                                {activeDonateId === p.id && (
                                                    <div className="animate-fade-in" style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px' }}>
                                                        <DonateForm projectId={p.id} onDonateSuccess={() => {
                                                            sessionStorage.setItem('scrollPosition', window.scrollY.toString());
                                                            window.location.reload();
                                                        }} />
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                ) : (
                                    <div style={{
                                        padding: '12px',
                                        textAlign: 'center',
                                        color: '#64748b',
                                        background: 'rgba(0,0,0,0.2)',
                                        borderRadius: '8px'
                                    }}>
                                        Funding Closed
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
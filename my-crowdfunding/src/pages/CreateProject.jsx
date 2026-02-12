import { useState } from "react";
import { ethers, parseUnits } from "ethers";
import { useNavigate } from "react-router-dom";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";

import { toast } from "react-hot-toast";

export default function CreateProject() {
    const [title, setTitle] = useState("");
    const [minGoal, setMinGoal] = useState("");
    const [maxGoal, setMaxGoal] = useState("");
    const [deadline, setDeadline] = useState("");
    const { signer } = useBlockchain();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Calculate min date for the input (current time in local format for datetime-local)
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    const minDateTime = now.toISOString().slice(0, 16);

    const create = async (e) => {
        e.preventDefault();
        if (!signer) return toast.error("Connect wallet first");
        if (Number(minGoal) <= 0 || Number(maxGoal) < Number(minGoal)) {
            return toast.error("Invalid goals. Min > 0 and Max >= Min");
        }
        if (!deadline) return toast.error("Please select a deadline");

        const deadlineTimestamp = Math.floor(new Date(deadline).getTime() / 1000);
        if (deadlineTimestamp <= Math.floor(Date.now() / 1000)) {
            return toast.error("Deadline must be in the future");
        }

        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            // Assuming goals are in USD, we scale to 18 decimals to match the value logic
            const minWei = parseUnits(minGoal, 18);
            const maxWei = parseUnits(maxGoal, 18);

            const tx = await cf.createProject(title, minWei, maxWei, deadlineTimestamp);
            const toastId = toast.loading("Creating project...");
            await tx.wait();
            toast.dismiss(toastId);

            navigate("/");
            toast.success("Project Created!");
        } catch (err) {
            toast.error(err.reason || err.message || "Transaction failed");
        }
        setLoading(false);
    };

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '700px', marginTop: '60px', paddingBottom: '60px' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Launch a Project</h1>
                <p style={{ color: '#94a3b8', fontSize: '1.2rem' }}>Bring your ideas to life with decentralized funding.</p>
            </div>

            <div className="glass-panel" style={{ padding: '40px' }}>
                <form onSubmit={create}>
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1' }}>Project Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Save the Amazon Rainforest"
                            required
                            style={{ fontSize: '1.1rem', padding: '16px' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1' }}>Min Goal ($)</label>
                            <input
                                type="number"
                                value={minGoal}
                                onChange={e => setMinGoal(e.target.value)}
                                placeholder="100"
                                required
                                style={{ fontSize: '1.1rem', padding: '16px' }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1' }}>Max Goal ($)</label>
                            <input
                                type="number"
                                value={maxGoal}
                                onChange={e => setMaxGoal(e.target.value)}
                                placeholder="1000"
                                required
                                style={{ fontSize: '1.1rem', padding: '16px' }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1' }}>Project Deadline</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="datetime-local"
                                value={deadline}
                                onChange={e => setDeadline(e.target.value)}
                                min={minDateTime}
                                required
                                style={{ fontSize: '1.1rem', padding: '16px', paddingRight: '45px' }}
                            />
                            <span style={{
                                position: 'absolute',
                                right: '16px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                pointerEvents: 'none',
                                fontSize: '1.2rem',
                                opacity: 0.7
                            }}>📅</span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner" style={{ width: '20px', height: '20px', border: '2px solid white', borderTop: '2px solid transparent' }}></span>
                                Creating...
                            </>
                        ) : "Create Project"}
                    </button>

                    <p style={{ marginTop: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                        Transaction required. Gas fees may apply.
                    </p>
                </form>
            </div>
        </div>
    );
}
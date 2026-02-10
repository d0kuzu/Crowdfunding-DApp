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
    const { signer } = useBlockchain();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const create = async (e) => {
        e.preventDefault();
        if (!signer) return toast.error("Connect wallet first");
        if (Number(minGoal) <= 0 || Number(maxGoal) < Number(minGoal)) {
            return toast.error("Invalid goals. Min > 0 and Max >= Min");
        }

        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            // Assuming goals are in USD, we scale to 18 decimals to match the value logic
            const minWei = parseUnits(minGoal, 18);
            const maxWei = parseUnits(maxGoal, 18);

            const tx = await cf.createProject(title, minWei, maxWei);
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
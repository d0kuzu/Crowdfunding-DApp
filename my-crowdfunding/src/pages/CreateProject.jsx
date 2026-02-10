import { useState } from "react";
import { ethers, parseUnits } from "ethers";
import { useNavigate } from "react-router-dom";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";

export default function CreateProject() {
    const [title, setTitle] = useState("");
    const [minGoal, setMinGoal] = useState("");
    const [maxGoal, setMaxGoal] = useState("");
    const { signer } = useBlockchain();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const create = async (e) => {
        e.preventDefault();
        if (!signer) return alert("Connect wallet first");
        if (Number(minGoal) <= 0 || Number(maxGoal) < Number(minGoal)) {
            return alert("Invalid goals. Min > 0 and Max >= Min");
        }

        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            // Assuming goals are in USD, we scale to 18 decimals to match the value logic
            const minWei = parseUnits(minGoal, 18);
            const maxWei = parseUnits(maxGoal, 18);

            const tx = await cf.createProject(title, minWei, maxWei);
            await tx.wait();
            navigate("/");
            alert("Project Created!");
        } catch (err) {
            alert(err.message || err.reason);
        }
        setLoading(false);
    };

    return (
        <div className="container" style={{ maxWidth: '600px', marginTop: '40px' }}>
            <h1>Launch a Project</h1>
            <div className="card">
                <form onSubmit={create}>
                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', fontWeight: 'bold' }}>Project Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Save the Forests"
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', fontWeight: 'bold' }}>Min Goal ($)</label>
                        <input
                            type="number"
                            value={minGoal}
                            onChange={e => setMinGoal(e.target.value)}
                            placeholder="100"
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', fontWeight: 'bold' }}>Max Goal ($)</label>
                        <input
                            type="number"
                            value={maxGoal}
                            onChange={e => setMaxGoal(e.target.value)}
                            placeholder="1000"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ marginTop: '20px', width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? "Creating..." : "Create Project"}
                    </button>
                </form>
            </div>
        </div>
    );
}
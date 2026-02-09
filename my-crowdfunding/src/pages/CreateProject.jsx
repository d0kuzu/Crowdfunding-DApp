import { useState } from "react";
import { ethers } from "ethers";
import { useNavigate } from "react-router-dom";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";

export default function CreateProject() {
    const [title, setTitle] = useState("");
    const { signer } = useBlockchain();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const create = async (e) => {
        e.preventDefault();
        if (!signer) return alert("Connect wallet first");

        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.createProject(title);
            await tx.wait();
            navigate("/"); // Редирект на главную
        } catch (err) {
            alert(err.message);
        }
        setLoading(false);
    };

    return (
        <div className="container" style={{ maxWidth: '600px' }}>
            <h1>Launch a Project</h1>
            <div className="card">
                <form onSubmit={create}>
                    <label>Project Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="e.g. Save the Forests"
                        required
                    />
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
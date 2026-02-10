import { useState, useEffect } from "react";
import { ethers, formatUnits } from "ethers";
import { useBlockchain } from "../context/BlockchainContext";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI, PRICES } from "../utils/constants";

export default function MyProjects() {
    const { signer, account } = useBlockchain();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!signer) return;
        loadMyProjects();
    }, [signer, account]);

    const loadMyProjects = async () => {
        setLoading(true);
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const count = await cf.projectCount();
            const myProjs = [];
            for (let i = 0; i < count; i++) {
                const p = await cf.projects(i);
                if (p.owner.toLowerCase() === account.toLowerCase()) {
                    // Explicit mapping to avoid spread issues with Ethers Result
                    myProjs.push({
                        id: i,
                        title: p.title,
                        owner: p.owner,
                        totalFundedValue: p.totalFundedValue,
                        minGoal: p.minGoal,
                        maxGoal: p.maxGoal,
                        status: Number(p.status),
                        fundsClaimed: p.fundsClaimed
                    });
                }
            }
            setProjects(myProjs);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    const handleClose = async (id) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.closeProject(id);
            await tx.wait();
            loadMyProjects();
        } catch (e) { alert(e.reason || e.message); }
    };

    const handleClaim = async (id, tokenAddr) => {
        try {
            const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, signer);
            const tx = await cf.claimFunds(id, tokenAddr);
            await tx.wait();
            alert("Funds Claimed!");
            loadMyProjects();
        } catch (e) { alert(e.reason || e.message); }
    };

    return (
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '20px' }}>
            <h2>My Projects</h2>

            {loading ? <p>Loading projects...</p> : (
                projects.length === 0 ? <p>No projects found.</p> : (
                    <div style={{ display: 'grid', gap: '20px' }}>
                        {projects.map((p) => (
                            <div key={p.id} className="card" style={{ padding: '20px', border: '1px solid #eee' }}>
                                <h3>{p.title} (#{p.id})</h3>
                                <p>Status: <strong>{['Open', 'Success', 'Failed'][p.status]}</strong></p>
                                <p>Raised Value: ${ethers.formatUnits(p.totalFundedValue, 0)} / Goal: ${ethers.formatUnits(p.minGoal, 0)} - ${ethers.formatUnits(p.maxGoal, 0)}</p>

                                {Number(p.status) === 0 && (
                                    <button className="btn btn-secondary" onClick={() => handleClose(p.id)}>Close Project</button>
                                )}

                                {Number(p.status) === 1 && (
                                    <div style={{ marginTop: '10px' }}>
                                        <p>Project Successful! Claim Funds:</p>
                                        <button className="btn btn-primary" onClick={() => handleClaim(p.id, DEPLOYED_ADDRESSES.TK1)}>Claim TK1</button>
                                        {' '}
                                        <button className="btn btn-primary" onClick={() => handleClaim(p.id, DEPLOYED_ADDRESSES.TK2)}>Claim TK2</button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    );
}

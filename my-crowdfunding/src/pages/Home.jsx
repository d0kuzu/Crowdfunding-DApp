import { useEffect, useState } from "react";
import { ethers, formatUnits } from "ethers";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI } from "../utils/constants";
import { useBlockchain } from "../context/BlockchainContext";
import DonateForm from "../components/DonateForm";
import UserBalances from "../components/UserBalances";

export default function Home() {
    const { signer, account } = useBlockchain(); // signer нужен для чтения, если провайдер RPC требует
    // В ethers v6 можно читать через provider, но используем signer если подключен
    const [projects, setProjects] = useState([]);
    const [activeDonateId, setActiveDonateId] = useState(null);

    const loadProjects = async () => {
        if (!window.ethereum) return;
        const provider = new ethers.BrowserProvider(window.ethereum);
        const cf = new ethers.Contract(DEPLOYED_ADDRESSES.CROWDFUNDING, CROWDFUNDING_ABI, provider);

        const count = await cf.projectCount();
        const list = [];
        for (let i = 0; i < count; i++) {
            const p = await cf.projects(i);
            if (p.exists) {
                list.push({ id: i, title: p.title, owner: p.owner, totalDonated: p.totalDonated });
            }
        }
        setProjects(list);
    };

    useEffect(() => { loadProjects(); }, []);

    return (
        <div className="container">
            <UserBalances />
            <h1>All Projects</h1>
            {projects.map(p => (
                <div key={p.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <h3 style={{ margin: '0 0 10px 0' }}>#{p.id} {p.title}</h3>
                            <p style={{ color: '#64748b', fontSize: '0.9em' }}>By: {p.owner}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ margin: 0, fontWeight: 'bold' }}>Total Raised</p>
                            <p style={{ margin: 0, fontSize: '1.2em' }}>{formatUnits(p.totalDonated, 18)}</p>
                        </div>
                    </div>

                    {account ? (
                        <>
                            <button
                                className="btn btn-secondary"
                                style={{ marginTop: '10px', width: '100%' }}
                                onClick={() => setActiveDonateId(activeDonateId === p.id ? null : p.id)}
                            >
                                {activeDonateId === p.id ? "Cancel" : "Support Project"}
                            </button>

                            {activeDonateId === p.id && (
                                <DonateForm projectId={p.id} onDonateSuccess={loadProjects} />
                            )}
                        </>
                    ) : (
                        <p style={{ color: 'red', fontSize: '0.8em' }}>Connect wallet to donate</p>
                    )}
                </div>
            ))}
        </div>
    );
}
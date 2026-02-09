import { Link } from "react-router-dom";
import { useBlockchain } from "../context/BlockchainContext";

export default function Navbar() {
    const { account, connectWallet, rtBalance } = useBlockchain();

    return (
        <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>CrowdDApp</h2>
                <Link to="/">Projects</Link>
                <Link to="/create">Create Project</Link>
            </div>

            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                {account ? (
                    <>
            <span style={{ fontWeight: 'bold', color: '#10b981' }}>
               Reward Balance: {parseFloat(rtBalance).toFixed(2)} RT
            </span>
                        <span style={{ background: '#f1f5f9', padding: '5px 10px', borderRadius: '4px' }}>
              {account.slice(0, 6)}...{account.slice(-4)}
            </span>
                    </>
                ) : (
                    <button className="btn btn-primary" onClick={connectWallet}>Connect Wallet</button>
                )}
            </div>
        </nav>
    );
}
import { Link } from "react-router-dom";
import { useBlockchain } from "../context/BlockchainContext";
import Notifications from "./Notifications";

export default function Navbar() {
    const { account, connectWallet, rtBalance } = useBlockchain();

    return (
        <nav style={{ padding: "10px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderBottom: "1px solid #eee" }}>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <Link to="/" style={{ fontWeight: "bold", fontSize: "1.2rem", textDecoration: "none", color: "#333" }}>CrowdApp</Link>
                <Link to="/my-projects" style={{ textDecoration: "none", color: "#555" }}>My Projects</Link>
                <Link to="/investments" style={{ textDecoration: "none", color: "#555" }}>My Investments</Link>
                <Link to="/create" className="btn btn-primary" style={{ padding: "5px 10px", fontSize: "0.9rem", textDecoration: "none", color: "white" }}>+ Create</Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {account ? (
                    <>
                        <span style={{ fontSize: "0.9em", color: "#777" }}>{account.slice(0, 6)}...{account.slice(-4)}</span>
                        <span style={{ fontWeight: "bold", color: "#eab308" }}>{parseFloat(rtBalance).toFixed(2)} RT</span>
                        <Notifications />
                    </>
                ) : (
                    <button onClick={connectWallet} className="btn btn-primary">Connect Wallet</button>
                )}
            </div>
        </nav>
    );
}
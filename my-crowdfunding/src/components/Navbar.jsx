import { Link, useLocation } from "react-router-dom";
import { useBlockchain } from "../context/BlockchainContext";

export default function Navbar() {
    const { account, connectWallet, rtBalance } = useBlockchain();
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="glass-panel" style={{
            position: 'sticky',
            top: '20px',
            zIndex: 100,
            margin: '0 20px',
            padding: '12px 24px',
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
        }}>
            <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
                <Link to="/" style={{
                    fontWeight: "800",
                    fontSize: "1.5rem",
                    textDecoration: "none",
                    color: "white",
                    letterSpacing: '-0.03em',
                    background: 'linear-gradient(to right, #3b82f6, #8b5cf6)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>
                    CrowdApp
                </Link>

                <div style={{ display: 'flex', gap: '8px' }}>
                    <NavLink to="/" active={isActive('/')}>Home</NavLink>
                    <NavLink to="/my-projects" active={isActive('/my-projects')}>My Projects</NavLink>
                    <NavLink to="/investments" active={isActive('/investments')}>Investments</NavLink>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Link to="/create" className="btn btn-primary" style={{ textDecoration: "none" }}>
                    + Create Project
                </Link>

                {account ? (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        background: 'rgba(15, 23, 42, 0.6)',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <div style={{
                            height: '8px',
                            width: '8px',
                            borderRadius: '50%',
                            background: '#22c55e',
                            boxShadow: '0 0 8px #22c55e'
                        }} />
                        <span style={{ fontSize: "0.9rem", color: "#94a3b8", fontFamily: 'monospace' }}>
                            {account.slice(0, 6)}...{account.slice(-4)}
                        </span>
                        <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)' }} />
                        <span style={{ fontWeight: "600", color: "#eab308" }}>
                            {parseFloat(rtBalance).toFixed(2)} RT
                        </span>
                    </div>
                ) : (
                    <button onClick={connectWallet} className="btn btn-secondary">
                        Connect Wallet
                    </button>
                )}
            </div>
        </nav>
    );
}

function NavLink({ to, children, active }) {
    return (
        <Link to={to} style={{
            textDecoration: "none",
            color: active ? "white" : "#94a3b8",
            fontWeight: active ? "600" : "500",
            padding: "8px 16px",
            borderRadius: "6px",
            transition: "all 0.2s",
            background: active ? "rgba(255,255,255,0.05)" : "transparent"
        }}>
            {children}
        </Link>
    );
}
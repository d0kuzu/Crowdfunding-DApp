import { useBlockchain } from "../context/BlockchainContext";

export default function ConnectWalletBlocker({ children }) {
    const { account, loading, connectWallet } = useBlockchain();

    if (loading) {
        return (
            <div style={{
                height: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                gap: '24px',
                background: 'var(--bg-dark)'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '3px solid rgba(59, 130, 246, 0.1)',
                    borderTop: '3px solid #3b82f6',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem', letterSpacing: '0.05em' }}>CONNECTING...</p>
            </div>
        );
    }

    if (!account) {
        return (
            <div style={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: 9999,
                background: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)'
            }}>
                <div className="glass-panel" style={{
                    padding: '60px',
                    textAlign: 'center',
                    maxWidth: '500px',
                    width: '90%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '24px',
                    border: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '32px',
                        boxShadow: '0 0 30px rgba(59, 130, 246, 0.3)',
                        marginBottom: '10px'
                    }}>
                        🔐
                    </div>

                    <div>
                        <h1 style={{ marginBottom: '12px', fontSize: '2.5rem', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Connect Wallet
                        </h1>
                        <p style={{ color: '#94a3b8', fontSize: '1.1rem', lineHeight: '1.6' }}>
                            Access the decentralized future of crowdfunding. Please connect your wallet to continue.
                        </p>
                    </div>

                    <button
                        className="btn btn-primary"
                        style={{
                            padding: '16px 40px',
                            fontSize: '1.2em',
                            width: '100%',
                            marginTop: '12px'
                        }}
                        onClick={connectWallet}
                    >
                        Connect Metamask
                    </button>

                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '16px' }}>
                        By connecting, you agree to our Terms of Service.
                    </p>
                </div>
            </div>
        );
    }

    return children;
}

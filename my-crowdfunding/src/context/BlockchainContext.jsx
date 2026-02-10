import { createContext, useState, useEffect, useContext } from "react";
import { ethers, formatUnits } from "ethers";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI, ERC20_ABI } from "../utils/constants";

import { toast } from "react-hot-toast";

const BlockchainContext = createContext();

export const BlockchainProvider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [signer, setSigner] = useState(null);
    const [rtBalance, setRtBalance] = useState("0");
    const [loading, setLoading] = useState(true);

    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const _signer = await provider.getSigner();
                const _account = await _signer.getAddress();
                setSigner(_signer);
                setAccount(_account);
            } catch (err) {
                console.error("User rejected", err);
                toast.error("Connection rejected");
            }
        } else {
            toast.error("Please install MetaMask!");
        }
    };

    const updateBalance = async () => {
        if (!signer) return;
        const rtContract = new ethers.Contract(DEPLOYED_ADDRESSES.RT, ERC20_ABI, signer);
        const bal = await rtContract.balanceOf(account);
        setRtBalance(formatUnits(bal, 18));
    };

    // Auto-connect and Event Listeners
    useEffect(() => {
        const checkConnection = async () => {
            if (window.ethereum) {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const accounts = await provider.listAccounts();
                if (accounts.length > 0) {
                    await connectWallet();
                }
            }
            setLoading(false);
        };

        checkConnection();

        if (window.ethereum) {
            window.ethereum.on('accountsChanged', () => window.location.reload());
            window.ethereum.on('chainChanged', () => window.location.reload());
        }

        return () => {
            if (window.ethereum) {
                window.ethereum.removeListener('accountsChanged', () => window.location.reload());
                window.ethereum.removeListener('chainChanged', () => window.location.reload());
            }
        };
    }, []);

    // Авто-обновление баланса при смене аккаунта
    useEffect(() => {
        if (account) updateBalance();
    }, [account]);

    return (
        <BlockchainContext.Provider value={{ account, signer, connectWallet, rtBalance, updateBalance, loading }}>
            {children}
        </BlockchainContext.Provider>
    );
};

export const useBlockchain = () => useContext(BlockchainContext);
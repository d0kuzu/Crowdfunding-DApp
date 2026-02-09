import { createContext, useState, useEffect, useContext } from "react";
import { ethers, formatUnits } from "ethers";
import { DEPLOYED_ADDRESSES, CROWDFUNDING_ABI, ERC20_ABI } from "../utils/constants";

const BlockchainContext = createContext();

export const BlockchainProvider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [signer, setSigner] = useState(null);
    const [rtBalance, setRtBalance] = useState("0");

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
            }
        } else {
            alert("Install MetaMask!");
        }
    };

    const updateBalance = async () => {
        if (!signer) return;
        const rtContract = new ethers.Contract(DEPLOYED_ADDRESSES.RT, ERC20_ABI, signer);
        const bal = await rtContract.balanceOf(account);
        setRtBalance(formatUnits(bal, 18));
    };

    // Авто-обновление баланса при смене аккаунта
    useEffect(() => {
        if (account) updateBalance();
    }, [account]);

    return (
        <BlockchainContext.Provider value={{ account, signer, connectWallet, rtBalance, updateBalance }}>
            {children}
        </BlockchainContext.Provider>
    );
};

export const useBlockchain = () => useContext(BlockchainContext);
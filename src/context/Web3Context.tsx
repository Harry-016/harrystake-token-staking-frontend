"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";
import HarryTokenABI from "../abi/HarryToken.json";
import HarryStakingABI from "../abi/HarryStaking.json";

interface Web3ContextProps {
    account: string | null;
    network: number | null;
    provider: ethers.BrowserProvider | null;
    signer: ethers.JsonRpcSigner | null;
    tokenContract: ethers.Contract | null;
    stakingContract: ethers.Contract | null;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    switchToSepolia: () => Promise<void>;
    balance: string;
}

const Web3Context = createContext<Web3ContextProps | null>(null);

const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_HT_TOKEN_ADDRESS || "";
const STAKING_ADDRESS = process.env.NEXT_PUBLIC_STAKING_PROXY_ADDRESS || "";
const TARGET_CHAIN_ID = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "11155111", 10);

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [account, setAccount] = useState<string | null>(null);
    const [network, setNetwork] = useState<number | null>(null);
    const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
    const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
    const [tokenContract, setTokenContract] = useState<ethers.Contract | null>(null);
    const [stakingContract, setStakingContract] = useState<ethers.Contract | null>(null);
    const [balance, setBalance] = useState("0");

    useEffect(() => {
        if (typeof window !== "undefined" && (window as any).ethereum) {
            const ethProvider = new ethers.BrowserProvider((window as any).ethereum);
            setProvider(ethProvider);

            (window as any).ethereum.on("accountsChanged", (accounts: string[]) => {
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                    updateSigner(ethProvider);
                } else {
                    disconnectWallet();
                }
            });

            (window as any).ethereum.on("chainChanged", (chainId: string) => {
                const chain = parseInt(chainId, 16);
                setNetwork(chain);
                if (chain !== TARGET_CHAIN_ID) {
                    // Could prompt here
                }
                updateSigner(ethProvider);
            });
            
            // Check connection initially
            ethProvider.listAccounts().then(accounts => {
                if (accounts.length > 0) {
                    setAccount(accounts[0].address);
                    ethProvider.getNetwork().then(n => setNetwork(Number(n.chainId)));
                    updateSigner(ethProvider);
                }
            });
        }
    }, []);

    const updateSigner = async (p: ethers.BrowserProvider) => {
        try {
            const s = await p.getSigner();
            setSigner(s);
            if (TOKEN_ADDRESS) {
                const tc = new ethers.Contract(TOKEN_ADDRESS, HarryTokenABI.abi, s);
                setTokenContract(tc);
                const bal = await tc.balanceOf(await s.getAddress());
                setBalance(ethers.formatEther(bal));
            }
            if (STAKING_ADDRESS) {
                const sc = new ethers.Contract(STAKING_ADDRESS, HarryStakingABI.abi, s);
                setStakingContract(sc);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const connectWallet = async () => {
        if (typeof window !== "undefined" && (window as any).ethereum) {
            try {
                const p = new ethers.BrowserProvider((window as any).ethereum);
                setProvider(p);
                const accounts = await p.send("eth_requestAccounts", []);
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                    const n = await p.getNetwork();
                    setNetwork(Number(n.chainId));
                    if (Number(n.chainId) !== TARGET_CHAIN_ID) {
                        await switchToSepolia();
                    }
                    await updateSigner(p);
                }
            } catch (e) {
                console.error("Connection error", e);
            }
        } else {
            alert("Please install MetaMask");
        }
    };

    const disconnectWallet = () => {
        setAccount(null);
        setSigner(null);
        setTokenContract(null);
        setStakingContract(null);
        setBalance("0");
    };

    const switchToSepolia = async () => {
        if ((window as any).ethereum) {
            try {
                await (window as any).ethereum.request({
                    method: "wallet_switchEthereumChain",
                    params: [{ chainId: "0xaa36a7" }], // Sepolia chain ID
                });
            } catch (error: any) {
                if (error.code === 4902) {
                    try {
                        await (window as any).ethereum.request({
                            method: "wallet_addEthereumChain",
                            params: [
                                {
                                    chainId: "0xaa36a7",
                                    chainName: "Sepolia test network",
                                    rpcUrls: ["https://sepolia.infura.io/v3/"],
                                    nativeCurrency: { name: "SepoliaETH", symbol: "SEP", decimals: 18 },
                                    blockExplorerUrls: ["https://sepolia.etherscan.io"],
                                },
                            ],
                        });
                    } catch (addError) {
                        console.error(addError);
                    }
                }
            }
        }
    };

    return (
        <Web3Context.Provider value={{ account, network, provider, signer, tokenContract, stakingContract, connectWallet, disconnectWallet, switchToSepolia, balance }}>
            {children}
        </Web3Context.Provider>
    );
};

export const useWeb3 = () => {
    const ctx = useContext(Web3Context);
    if (!ctx) throw new Error("useWeb3 must be used within a Web3Provider");
    return ctx;
};

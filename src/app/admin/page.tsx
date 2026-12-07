"use client";
import React, { useEffect, useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { ShieldCheck, ShieldAlert, Users, LayoutDashboard, History, Settings, PauseCircle, AlertCircle } from "lucide-react";
import { ethers } from "ethers";
import HarryStakingABI from "@/abi/HarryStaking.json";

export default function AdminPage() {
    const { account, signer, network } = useWeb3();
    const [token, setToken] = useState<string | null>(null);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isPaused, setIsPaused] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    const STAKING_PROXY = process.env.NEXT_PUBLIC_STAKING_PROXY_ADDRESS!;

    useEffect(() => {
        if (token) {
            fetchStats();
        }
    }, [token]);

    const fetchStats = async () => {
        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
            const res = await fetch(`${backendUrl}/api/admin/stats`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                setStats(await res.json());
            } else {
                setError("Failed to fetch stats");
            }

            // Fetch pause state
            if (signer) {
                const contract = new ethers.Contract(STAKING_PROXY, HarryStakingABI.abi, signer);
                setIsPaused(await contract.paused());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleTogglePause = async () => {
        if (!signer) return;
        setActionLoading(true);
        try {
            const contract = new ethers.Contract(STAKING_PROXY, HarryStakingABI.abi, signer);
            const tx = isPaused ? await contract.unpause() : await contract.pause();
            await tx.wait();
            setIsPaused(!isPaused);
        } catch (e: any) {
            console.error(e);
            alert(e.reason || e.message);
        }
        setActionLoading(false);
    };

    const handleLogin = async () => {
        if (!account || !signer) return;
        setLoading(true);
        setError("");
        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
            const resNonce = await fetch(`${backendUrl}/api/admin/nonce/${account}`);
            if (!resNonce.ok) throw new Error("Not authorized or failed to get nonce");
            const { nonce } = await resNonce.json();

            const message = `Sign this message to authenticate as Admin. Nonce: ${nonce}`;
            const signature = await signer.signMessage(message);

            const resLogin = await fetch(`${backendUrl}/api/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ wallet: account, signature })
            });
            
            if (!resLogin.ok) throw new Error("Login failed");
            const data = await resLogin.json();
            setToken(data.token);
        } catch (e: any) {
            setError(e.message);
        }
        setLoading(false);
    };

    if (!account) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4">
                <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                    <ShieldAlert className="w-10 h-10 text-charcoal/30" />
                </div>
                <h2 className="text-2xl font-display font-bold text-charcoal mb-2">Admin Access Required</h2>
                <p className="text-charcoal/60 max-w-md text-center">Please connect your authorized administrator wallet to access this portal.</p>
            </div>
        );
    }

    if (!token) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4">
                <div className="bg-white rounded-3xl shadow-xl border border-border-subtle p-8 max-w-md w-full relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                    
                    <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mb-6">
                        <ShieldCheck className="w-8 h-8 text-gold" />
                    </div>
                    
                    <h2 className="text-2xl font-display font-bold text-charcoal mb-2">Protocol Authentication</h2>
                    <p className="text-charcoal/60 text-sm mb-8">Sign a secure message to verify your identity and access the administration dashboard.</p>
                    
                    {error && <div className="p-3 mb-6 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100 font-medium">{error}</div>}
                    
                    <button 
                        onClick={handleLogin} 
                        disabled={loading} 
                        className="w-full bg-charcoal text-white font-medium py-3 px-4 rounded-full hover:bg-charcoal/90 transition-colors disabled:opacity-50 flex justify-center items-center"
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Sign to Login"}
                    </button>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="flex items-center justify-center py-32">
                <div className="w-10 h-10 border-4 border-border-subtle border-t-gold rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-subtle pb-6">
                <div>
                    <h1 className="text-3xl font-display font-bold text-charcoal flex items-center">
                        <ShieldCheck className="w-8 h-8 text-gold mr-3" />
                        Protocol Administration
                    </h1>
                    <p className="text-charcoal/60 mt-2">Manage the HarryStake protocol configuration and monitor system health.</p>
                </div>
                <div className="flex flex-col items-end">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                        Connected as Administrator
                    </span>
                    <span className="text-xs text-charcoal/40 mt-2 font-mono">
                        {network === 11155111 ? "Ethereum Sepolia Testnet" : "Local Testnet"}
                    </span>
                </div>
            </div>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-charcoal/60 uppercase tracking-wider">Total Users</h3>
                        <Users className="w-5 h-5 text-gold" />
                    </div>
                    <p className="text-3xl font-display font-bold text-charcoal">{stats.totalUsers}</p>
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-charcoal/60 uppercase tracking-wider">Active Staked</h3>
                        <LayoutDashboard className="w-5 h-5 text-gold" />
                    </div>
                    <p className="text-3xl font-display font-bold text-charcoal">{(Number(stats.totalStaked) / 1e18).toLocaleString()} <span className="text-base text-charcoal/40">HT</span></p>
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-charcoal/60 uppercase tracking-wider">Rewards Paid</h3>
                        <History className="w-5 h-5 text-gold" />
                    </div>
                    <p className="text-3xl font-display font-bold text-charcoal">{(Number(stats.totalRewardsPaid) / 1e18).toLocaleString()} <span className="text-base text-charcoal/40">HT</span></p>
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-charcoal/60 uppercase tracking-wider">Penalties</h3>
                        <AlertCircle className="w-5 h-5 text-brown" />
                    </div>
                    <p className="text-3xl font-display font-bold text-charcoal">{(Number(stats.totalPenalties) / 1e18).toLocaleString()} <span className="text-base text-charcoal/40">HT</span></p>
                </div>
            </div>

            {/* Contract Management */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white shadow-sm sm:rounded-2xl border border-border-subtle overflow-hidden">
                        <div className="px-6 py-5 border-b border-border-subtle bg-bg-secondary flex justify-between items-center">
                            <h3 className="text-lg font-display font-semibold text-charcoal flex items-center">
                                <Settings className="w-5 h-5 mr-2 text-charcoal/60" />
                                Plan Configuration
                            </h3>
                            <span className="text-xs bg-green-100 border border-green-200 px-2 py-1 rounded text-green-800 uppercase tracking-wider font-bold">Editable</span>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-charcoal/60 mb-6">Click edit to update on-chain reward configurations.</p>
                            
                            <div className="space-y-4">
                                {[
                                    { id: 1, name: "1 Day", reward: "1.00%", penalty: "50%", dur: 86400 },
                                    { id: 2, name: "1 Week", reward: "2.50%", penalty: "25%", dur: 604800 },
                                    { id: 3, name: "1 Month", reward: "5.00%", penalty: "20%", dur: 2592000 },
                                    { id: 4, name: "6 Months", reward: "7.50%", penalty: "15%", dur: 15552000 },
                                    { id: 5, name: "1 Year", reward: "10.00%", penalty: "10%", dur: 31536000 },
                                ].map((plan, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border-subtle bg-background">
                                        <div className="font-semibold text-charcoal w-1/4">{plan.name}</div>
                                        <div className="w-1/4 text-sm"><span className="text-charcoal/50 text-xs uppercase block">Reward</span> <span className="font-medium text-gold">{plan.reward}</span></div>
                                        <div className="w-1/4 text-sm"><span className="text-charcoal/50 text-xs uppercase block">Early Penalty</span> <span className="font-medium text-brown-light">{plan.penalty}</span></div>
                                        <div className="w-1/4 text-right">
                                            <button 
                                                onClick={async () => {
                                                    const newReward = window.prompt(`Enter new Reward % for ${plan.name} (e.g., 5.5):`, parseFloat(plan.reward).toString());
                                                    if (!newReward) return;
                                                    try {
                                                        const rBps = Math.floor(parseFloat(newReward) * 100);
                                                        const pBps = parseInt(plan.penalty) * 100;
                                                        const contract = new ethers.Contract(STAKING_PROXY, HarryStakingABI.abi, signer);
                                                        setActionLoading(true);
                                                        const tx = await contract.updatePlan(plan.id, plan.dur, rBps, pBps);
                                                        await tx.wait();
                                                        alert("Plan updated successfully!");
                                                    } catch (e: any) {
                                                        alert(e.reason || "Update failed");
                                                    }
                                                    setActionLoading(false);
                                                }}
                                                disabled={actionLoading}
                                                className="text-xs font-semibold bg-white border border-border-subtle hover:border-gold hover:text-gold transition-colors px-3 py-1.5 rounded-lg text-charcoal/60"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-charcoal shadow-xl rounded-2xl p-6 border border-charcoal text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                        <h3 className="text-lg font-display font-semibold mb-4 flex items-center text-white">
                            <ShieldAlert className="w-5 h-5 mr-2 text-red-400" />
                            Danger Zone
                        </h3>
                        <p className="text-white/60 text-sm mb-6 leading-relaxed">
                            Pausing the protocol will prevent all new stakes. Users can still withdraw existing stakes. This requires the <span className="font-mono text-xs bg-white/10 px-1 rounded">PAUSER_ROLE</span>.
                        </p>
                        <button 
                            onClick={handleTogglePause}
                            disabled={actionLoading}
                            className={`w-full flex items-center justify-center px-4 py-3 border rounded-xl font-medium transition-colors ${
                                isPaused 
                                ? "bg-green-600/20 hover:bg-green-600/30 border-green-500/50 text-green-400" 
                                : "bg-red-600/20 hover:bg-red-600/30 border-red-500/50 text-red-400"
                            }`}
                        >
                            {actionLoading ? (
                                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                            ) : (
                                <PauseCircle className="w-4 h-4 mr-2" />
                            )}
                            {isPaused ? "Unpause Protocol" : "Pause Protocol"}
                        </button>
                        <p className="text-xs text-white/40 text-center mt-3">Executes on-chain transaction</p>
                    </div>
                </div>

            </div>
        </div>
    );
}

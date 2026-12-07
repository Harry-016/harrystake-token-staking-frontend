"use client";
import React, { useEffect, useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { Wallet, LayoutDashboard, Clock, History, AlertCircle } from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { ethers } from "ethers";

export default function Dashboard() {
    const { account, balance } = useWeb3();
    const [positions, setPositions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [unstakePos, setUnstakePos] = useState<any>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const { stakingContract } = useWeb3();

    const handleUnstake = async () => {
        if (!unstakePos || !stakingContract) return;
        setActionLoading(true);
        setError("");
        try {
            const tx = await stakingContract.unstake(unstakePos.positionId);
            await tx.wait();
            setUnstakePos(null);
            // Refresh
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
            const r = await fetch(`${backendUrl}/api/user/${account}/positions`);
            setPositions(await r.json());
        } catch(e: any) {
            console.error(e);
            setError(e.reason || e.message || "Transaction failed");
        }
        setActionLoading(false);
    };

    const fetchPositions = async () => {
        if (!account) return;
        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
            const r = await fetch(`${backendUrl}/api/user/${account}/positions`);
            if (r.ok) {
                setPositions(await r.json());
            } else {
                console.error("Failed to fetch positions");
                setPositions([]);
            }
        } catch(e) {
            console.error(e);
            setPositions([]);
        }
    };

    useEffect(() => {
        fetchPositions().then(() => setLoading(false));
        const interval = setInterval(fetchPositions, 10000); // 10 second auto-polling
        return () => clearInterval(interval);
    }, [account]);

    const activePositions = positions.filter(p => !p.withdrawn);
    const totalStaked = activePositions.reduce((acc, p) => acc + BigInt(p.amount || 0), 0n);
    const pendingRewards = activePositions.reduce((acc, p) => acc + (BigInt(p.amount || 0) * BigInt(p.rewardBps || 0) / 10000n), 0n);
    const claimedRewards = positions.filter(p => p.withdrawn && BigInt(p.reward || 0) > 0).reduce((acc, p) => acc + BigInt(p.reward || 0), 0n);

    let rewardRate = "0.00";
    if (totalStaked > 0n) {
        rewardRate = ((Number(pendingRewards) / Number(totalStaked)) * 100).toFixed(2);
    }

    // Generate Chart Data
    const chartData = React.useMemo(() => {
        if (activePositions.length === 0) return [];
        
        let data = [];
        let currentBalance = Number(balance);
        let currentStaked = Number(ethers.formatEther(totalStaked));
        
        data.push({ name: 'Today', value: currentBalance + currentStaked });
        
        // Sort positions by maturity
        const sorted = [...activePositions].sort((a, b) => (a.endTime || a.lockEnd) - (b.endTime || b.lockEnd));
        
        let accumulated = currentBalance + currentStaked;
        sorted.forEach(p => {
            const reward = (Number(ethers.formatEther(p.amount || 0)) * (p.rewardBps || 0)) / 10000;
            accumulated += reward;
            const date = new Date((p.endTime || p.lockEnd) * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            data.push({ name: date, value: Math.floor(accumulated) });
        });
        
        return data;
    }, [activePositions, balance, totalStaked]);

    // Get greeting
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

    if (!account) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4">
                <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                    <Wallet className="w-10 h-10 text-gold" />
                </div>
                <h2 className="text-2xl font-display font-bold text-charcoal mb-2">Connect Your Wallet</h2>
                <p className="text-charcoal/60 mb-8 max-w-md text-center">Please connect your MetaMask wallet to view your personal staking dashboard and portfolio.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <div className="w-10 h-10 border-4 border-border-subtle border-t-gold rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-charcoal">{greeting}</h1>
                    <p className="text-charcoal/60 mt-1">Your staking overview and portfolio performance.</p>
                </div>
                <Link href="/staking" className="inline-flex items-center px-6 py-2.5 bg-charcoal hover:bg-charcoal/90 text-white text-sm font-medium rounded-full shadow-sm transition-colors">
                    + New Position
                </Link>
            </div>
            
            {/* Portfolio Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* HT Balance (White) */}
                <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-medium text-charcoal/60">Available HT</span>
                        <Wallet className="w-5 h-5 text-charcoal/40" />
                    </div>
                    <div>
                        <div className="text-3xl font-display font-bold text-charcoal truncate">{Number(balance).toFixed(2)}</div>
                        <div className="text-xs text-charcoal/40 mt-1 uppercase tracking-wider">In Wallet</div>
                    </div>
                </div>

                {/* Total Staked (Charcoal) */}
                <div className="bg-charcoal rounded-2xl shadow-sm border border-charcoal p-6 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <span className="text-sm font-medium text-white/70">Total Staked</span>
                        <LayoutDashboard className="w-5 h-5 text-gold" />
                    </div>
                    <div className="relative z-10">
                        <div className="text-3xl font-display font-bold text-white truncate">{(Number(totalStaked) / 1e18).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <div className="text-xs text-white/50 mt-1 uppercase tracking-wider">Locked HT</div>
                    </div>
                </div>

                {/* Pending Rewards (Gold/Brown accent) */}
                <div className="bg-white rounded-2xl shadow-sm border border-gold/30 p-6 flex flex-col justify-between relative overflow-hidden hover:shadow-md transition-shadow">
                    <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent pointer-events-none"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <span className="text-sm font-medium text-charcoal/80">Pending Rewards</span>
                        <div className="w-2 h-2 rounded-full bg-gold animate-pulse mt-1.5"></div>
                    </div>
                    <div className="relative z-10">
                        <div className="text-3xl font-display font-bold text-charcoal truncate">{(Number(pendingRewards) / 1e18).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <div className="text-xs text-gold-hover font-medium mt-1 uppercase tracking-wider">Est. at Maturity</div>
                    </div>
                </div>

                {/* Claimed Rewards (White) */}
                <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-medium text-charcoal/60">Claimed Rewards</span>
                        <History className="w-5 h-5 text-charcoal/40" />
                    </div>
                    <div>
                        <div className="text-3xl font-display font-bold text-charcoal truncate">{(Number(claimedRewards) / 1e18).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <div className="text-xs text-green-600 font-medium mt-1 uppercase tracking-wider">Realized</div>
                    </div>
                </div>
            </div>

            {/* Chart Area */}
            <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6 overflow-hidden">
                <div className="mb-6 flex justify-between items-end">
                    <div>
                        <h3 className="text-lg font-display font-semibold text-charcoal">Portfolio Projection</h3>
                        <p className="text-sm text-charcoal/60">Estimated balance growth based on current active stakes.</p>
                    </div>
                </div>
                
                <div className="h-72 w-full">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#D4A72C" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#D4A72C" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E1D6" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8A6A4A' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8A6A4A' }} tickFormatter={(val) => val.toLocaleString()} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: '1px solid #E7E1D6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: any) => [`${Number(value ?? 0).toLocaleString()} HT`, 'Estimated Balance']}
                                />
                                <Area type="monotone" dataKey="value" stroke="#D4A72C" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-bg-secondary rounded-xl">
                            <LayoutDashboard className="w-8 h-8 text-charcoal/20 mb-2" />
                            <span className="text-charcoal/50 text-sm font-medium">No active stakes to project</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Active Positions */}
            <div className="bg-white rounded-2xl shadow-sm border border-border-subtle overflow-hidden">
                <div className="px-6 py-5 border-b border-border-subtle flex justify-between items-center bg-background/50">
                    <h3 className="text-lg font-display font-semibold text-charcoal">Your Positions</h3>
                    <span className="bg-charcoal text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        {activePositions.length} Active
                    </span>
                </div>
                
                {positions.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                            <LayoutDashboard className="w-8 h-8 text-charcoal/30" />
                        </div>
                        <h4 className="text-lg font-medium text-charcoal mb-1">No positions yet</h4>
                        <p className="text-charcoal/60 mb-6 text-sm">Your staking activity will appear here.</p>
                        <Link href="/staking" className="inline-flex px-6 py-2 bg-charcoal text-white text-sm font-medium rounded-full">
                            Start Staking
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border-subtle">
                            <thead className="bg-bg-secondary">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/60 uppercase tracking-wider">Position</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/60 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/60 uppercase tracking-wider">Reward</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/60 uppercase tracking-wider">Maturity</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-charcoal/60 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-border-subtle">
                                {positions.map((p, i) => {
                                    const amountHT = Number(p.amount) / 1e18;
                                    const rewardRate = p.rewardBps / 100;
                                    const estReward = (amountHT * rewardRate) / 100;
                                    
                                    const maturityDate = new Date(p.lockEnd * 1000);
                                    const now = new Date();
                                    const isMatured = !p.withdrawn && maturityDate <= now;
                                    
                                    let statusNode;
                                    if (p.withdrawn) {
                                        statusNode = <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Unstaked</span>;
                                    } else if (isMatured) {
                                        statusNode = <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Matured</span>;
                                    } else {
                                        statusNode = <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gold/20 text-brown">Active</span>;
                                    }

                                    return (
                                        <tr key={i} className="hover:bg-bg-secondary/50 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="w-8 h-8 rounded-full bg-charcoal/5 flex items-center justify-center mr-3 text-xs font-bold text-charcoal">
                                                        #{p.positionId}
                                                    </div>
                                                    <div className="text-sm font-medium text-charcoal">
                                                        Plan {p.planId}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-charcoal">{amountHT.toLocaleString()} HT</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-charcoal">+{estReward.toLocaleString()} HT <span className="text-xs text-charcoal/50">({rewardRate}%)</span></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-charcoal/70">
                                                    <Clock className="w-3.5 h-3.5 mr-1.5 text-charcoal/40" />
                                                    {maturityDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                {statusNode}
                                                {/* Unstake Button */}
                                                {!p.withdrawn && (
                                                    <button 
                                                        onClick={() => setUnstakePos({ ...p, isMatured, estReward, amountHT })}
                                                        className={`ml-4 text-xs font-medium px-3 py-1 rounded border transition-colors ${isMatured ? 'border-green-600 text-green-600 hover:bg-green-50' : 'border-red-500 text-red-500 hover:bg-red-50'}`}
                                                    >
                                                        Unstake
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Unstake Modal */}
            {unstakePos && (
                <div className="fixed inset-0 bg-charcoal/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden">
                        <h3 className="text-xl font-display font-bold text-charcoal mb-2">
                            {unstakePos.isMatured ? "Withdraw Position" : "Early Withdrawal Warning"}
                        </h3>
                        
                        {!unstakePos.isMatured && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start">
                                <AlertCircle className="w-5 h-5 text-red-600 mr-2 mt-0.5 shrink-0" />
                                <p className="text-sm text-red-800 font-medium">This position has not reached maturity. You will lose a percentage of your earned rewards as a penalty.</p>
                            </div>
                        )}

                        <div className="space-y-4 mb-8 text-sm">
                            <div className="flex justify-between items-center pb-3 border-b border-border-subtle">
                                <span className="text-charcoal/60">Principal</span>
                                <span className="font-medium text-charcoal">{unstakePos.amountHT.toLocaleString()} HT</span>
                            </div>
                            <div className="flex justify-between items-center pb-3 border-b border-border-subtle">
                                <span className="text-charcoal/60">Estimated Reward</span>
                                <span className="font-medium text-green-600">+{unstakePos.estReward.toLocaleString()} HT</span>
                            </div>
                            {!unstakePos.isMatured && (
                                <div className="flex justify-between items-center pb-3 border-b border-border-subtle">
                                    <span className="text-charcoal/60">Early Penalty</span>
                                    <span className="font-medium text-red-500">
                                        -{ (unstakePos.estReward * (unstakePos.penaltyBps || 0) / 10000).toLocaleString() } HT
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between items-center pt-2">
                                <span className="font-bold text-charcoal">Estimated Return</span>
                                <span className="font-display font-bold text-lg text-charcoal">
                                    { (unstakePos.amountHT + (unstakePos.isMatured ? unstakePos.estReward : unstakePos.estReward * (10000 - (unstakePos.penaltyBps || 0)) / 10000)).toLocaleString() } HT
                                </span>
                            </div>
                        </div>

                        {error && <div className="mb-4 text-red-500 text-sm font-medium">{error}</div>}

                        <div className="flex space-x-3">
                            <button 
                                onClick={() => setUnstakePos(null)} 
                                disabled={actionLoading}
                                className="flex-1 bg-bg-secondary text-charcoal py-3 rounded-full font-medium hover:bg-border-subtle transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleUnstake} 
                                disabled={actionLoading}
                                className={`flex-1 py-3 rounded-full font-medium text-white transition-colors disabled:opacity-50 flex items-center justify-center ${unstakePos.isMatured ? 'bg-charcoal hover:bg-charcoal/90' : 'bg-red-600 hover:bg-red-700'}`}
                            >
                                {actionLoading ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : (unstakePos.isMatured ? "Withdraw" : "Confirm Early")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

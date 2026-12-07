"use client";
import React, { useEffect, useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { Search, Filter, ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";

export default function HistoryPage() {
    const { account } = useWeb3();
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");

    const fetchHistory = async () => {
        if (!account) return;
        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
            const r = await fetch(`${backendUrl}/api/user/${account}/history`);
            if (r.ok) {
                const data = await r.json();
                setHistory(data);
            } else {
                setHistory([]);
            }
        } catch (e) {
            console.error(e);
            setHistory([]);
        }
    };

    useEffect(() => {
        fetchHistory().then(() => setLoading(false));
        const interval = setInterval(fetchHistory, 10000);
        return () => clearInterval(interval);
    }, [account]);

    if (!account) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4">
                <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                    <Wallet className="w-10 h-10 text-gold" />
                </div>
                <h2 className="text-2xl font-display font-bold text-charcoal mb-2">Connect Your Wallet</h2>
                <p className="text-charcoal/60 mb-8 max-w-md text-center">Please connect your MetaMask wallet to view your transaction history.</p>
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

    const filteredHistory = history.filter(tx => {
        if (filter !== "ALL" && tx.type !== filter) return false;
        if (search && !tx.transactionHash.includes(search.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="space-y-8 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-charcoal">Transaction Statement</h1>
                    <p className="text-charcoal/60 mt-1">A complete record of your staking activity and rewards.</p>
                </div>
            </div>

            <div className="bg-white shadow-sm rounded-2xl border border-border-subtle overflow-hidden">
                <div className="p-6 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-bg-secondary/30">
                    <div className="flex space-x-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                        {["ALL", "STAKE", "UNSTAKE", "REWARD", "PENALTY"].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                                    filter === f 
                                        ? "bg-charcoal text-white" 
                                        : "bg-white border border-border-subtle text-charcoal/60 hover:bg-bg-secondary"
                                }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    
                    <div className="relative">
                        <Search className="w-4 h-4 text-charcoal/40 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input 
                            type="text" 
                            placeholder="Search Tx Hash..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-border-subtle rounded-full text-sm focus:outline-none focus:border-gold w-full sm:w-64 bg-white"
                        />
                    </div>
                </div>

                {filteredHistory.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                            <Filter className="w-8 h-8 text-charcoal/30" />
                        </div>
                        <h4 className="text-lg font-medium text-charcoal mb-1">No transactions found</h4>
                        <p className="text-charcoal/60 text-sm">Adjust your filters or start staking to generate activity.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border-subtle">
                            <thead className="bg-white">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">Position</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">Transaction</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-border-subtle">
                                {filteredHistory.map((tx, i) => {
                                    const amountStr = tx.amount ? (Number(tx.amount) / 1e18).toLocaleString() + " HT" : "-";
                                    let typeColor = "text-charcoal";
                                    let Icon = ArrowDownRight;
                                    
                                    if (tx.type === "STAKE") { typeColor = "text-charcoal"; Icon = ArrowUpRight; }
                                    if (tx.type === "UNSTAKE") { typeColor = "text-charcoal"; Icon = ArrowDownRight; }
                                    if (tx.type === "REWARD") { typeColor = "text-green-600"; Icon = ArrowDownRight; }
                                    if (tx.type === "PENALTY") { typeColor = "text-red-500"; Icon = ArrowUpRight; }

                                    return (
                                        <tr key={i} className="hover:bg-bg-secondary/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal/70">
                                                {new Date(tx.timestamp * 1000).toLocaleString(undefined, {
                                                    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                                })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 bg-charcoal/5 ${typeColor}`}>
                                                        <Icon className="w-3 h-3" />
                                                    </div>
                                                    <span className={`text-sm font-semibold uppercase tracking-wider ${typeColor}`}>
                                                        {tx.type}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal/70">
                                                {tx.positionId ? `#${tx.positionId}` : "-"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-charcoal">
                                                {amountStr}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <a 
                                                    href={`https://sepolia.etherscan.io/tx/${tx.transactionHash}`} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center text-gold hover:text-gold-hover transition-colors font-medium"
                                                >
                                                    {tx.transactionHash.substring(0, 10)}...
                                                    <ArrowUpRight className="w-3 h-3 ml-1" />
                                                </a>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

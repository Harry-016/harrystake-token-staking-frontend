"use client";
import React, { useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { Droplet, Wallet, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function FaucetPage() {
    const { account } = useWeb3();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleClaim = async () => {
        if (!account) return;
        setLoading(true);
        setError("");
        setSuccess("");
        
        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
            const res = await fetch(`${backendUrl}/api/faucet`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ wallet: account })
            });
            const data = await res.json();
            
            if (!res.ok) throw new Error(data.error || "Failed to claim tokens");
            
            setSuccess(data.txHash);
        } catch (e: any) {
            setError(e.message);
        }
        setLoading(false);
    };

    return (
        <div className="space-y-8 py-8 flex justify-center items-center min-h-[70vh]">
            <div className="bg-white rounded-3xl shadow-xl border border-border-subtle p-8 md:p-12 max-w-lg w-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gold/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                
                <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mb-6">
                    <Droplet className="w-8 h-8 text-gold" />
                </div>
                
                <h1 className="text-3xl font-display font-bold text-charcoal mb-2">Harry Token Faucet</h1>
                <p className="text-charcoal/60 mb-8 leading-relaxed">
                    Claim 1,000 HT (Testnet Tokens) to your Sepolia wallet to test the HarryStake platform. Limit one claim per 24 hours.
                </p>

                {!account ? (
                    <div className="bg-bg-secondary border border-border-subtle rounded-2xl p-6 text-center">
                        <Wallet className="w-8 h-8 text-charcoal/40 mx-auto mb-3" />
                        <h3 className="font-semibold text-charcoal mb-1">Wallet Not Connected</h3>
                        <p className="text-sm text-charcoal/60">Connect your MetaMask to claim tokens.</p>
                    </div>
                ) : success ? (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
                        <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
                        <h3 className="font-semibold text-green-900 mb-1">Tokens Claimed!</h3>
                        <p className="text-sm text-green-700 mb-4">1,000 HT has been sent to your wallet.</p>
                        <a 
                            href={`https://sepolia.etherscan.io/tx/${success}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-semibold bg-white border border-green-200 text-green-800 px-4 py-2 rounded-full hover:bg-green-100 transition-colors"
                        >
                            View on Etherscan
                        </a>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="bg-background border border-border-subtle rounded-xl p-4">
                            <span className="block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1">Connected Wallet</span>
                            <span className="font-mono text-charcoal">{account}</span>
                        </div>
                        
                        {error && (
                            <div className="flex items-start bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100">
                                <AlertCircle className="w-5 h-5 mr-2 shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}
                        
                        <button
                            onClick={handleClaim}
                            disabled={loading}
                            className="w-full bg-charcoal text-white font-medium py-4 rounded-full hover:bg-charcoal/90 transition-colors disabled:opacity-50 flex items-center justify-center"
                        >
                            {loading ? (
                                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div> Processing...</>
                            ) : "Claim 1,000 HT"}
                        </button>
                    </div>
                )}
                
                <div className="mt-8 pt-6 border-t border-border-subtle flex justify-between items-center text-sm">
                    <span className="text-charcoal/50">Need more?</span>
                    <Link href="/staking" className="text-gold font-semibold hover:text-gold-hover transition-colors">Go to Staking &rarr;</Link>
                </div>
            </div>
        </div>
    );
}

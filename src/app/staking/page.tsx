"use client";
import React, { useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { ethers } from "ethers";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowRight, Wallet, Lock, Clock, Percent } from "lucide-react";

const PLANS = [
    { id: 1, name: "1 DAY", duration: "1 Day", reward: 1, min: 100, max: 100000, penalty: 50 },
    { id: 2, name: "1 WEEK", duration: "7 Days", reward: 2.5, min: 100, max: 100000, penalty: 25 },
    { id: 3, name: "1 MONTH", duration: "30 Days", reward: 5, min: 100, max: 100000, penalty: 20 },
    { id: 4, name: "6 MONTHS", duration: "180 Days", reward: 7.5, min: 100, max: 100000, penalty: 15 },
    { id: 5, name: "1 YEAR", duration: "365 Days", reward: 10, min: 100, max: 100000, penalty: 10, featured: true },
];

export default function StakingPage() {
    const { account, tokenContract, stakingContract } = useWeb3();
    const [selectedPlan, setSelectedPlan] = useState<any>(null);
    const [amount, setAmount] = useState("");
    const [step, setStep] = useState(0); // 0 = input, 1 = approve, 2 = stake, 3 = success
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [calcAmount, setCalcAmount] = useState("");
    const [calcPlan, setCalcPlan] = useState<any>(PLANS[4]);

    const handleStakeFlow = async () => {
        if (!amount || isNaN(Number(amount)) || Number(amount) < selectedPlan.min) {
            setError(`Minimum stake is ${selectedPlan.min} HT`);
            return;
        }
        setLoading(true);
        setError("");
        
        try {
            const parsedAmount = ethers.parseEther(amount);
            
            // Check allowance
            const allowance = await tokenContract!.allowance(account, await stakingContract!.getAddress());
            
            if (allowance < parsedAmount) {
                setStep(1);
                const txApprove = await tokenContract!.approve(await stakingContract!.getAddress(), parsedAmount);
                await txApprove.wait();
            }

            setStep(2);
            const txStake = await stakingContract!.stake(selectedPlan.id, parsedAmount);
            await txStake.wait();
            
            setStep(3); // Success
        } catch (e: any) {
            console.error(e);
            setError(e.reason || e.message || "Transaction failed");
            setStep(0);
        }
        setLoading(false);
    };

    return (
        <div className="space-y-12 py-8">
            
            {/* Header */}
            <div>
                <h1 className="text-3xl font-display font-bold text-charcoal">Choose Your Staking Plan</h1>
                <p className="text-charcoal/60 mt-2 max-w-2xl">Lock your Harry Token (HT) to earn predictable, fixed-term rewards. The longer you lock, the higher the yield.</p>
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {PLANS.map(plan => (
                    <div 
                        key={plan.id} 
                        className={`bg-white rounded-2xl flex flex-col transition-all duration-300 ${plan.featured ? 'border-2 border-gold shadow-lg shadow-gold/10 transform -translate-y-2' : 'border border-border-subtle shadow-sm hover:shadow-md'}`}
                    >
                        {plan.featured && (
                            <div className="bg-gold text-charcoal text-[10px] font-bold uppercase tracking-widest py-1 text-center rounded-t-xl">
                                Most Selected
                            </div>
                        )}
                        <div className="p-6 flex-1 flex flex-col">
                            <h3 className="text-sm font-bold text-charcoal/50 uppercase tracking-widest mb-1">{plan.name}</h3>
                            <div className="text-4xl font-display font-bold text-charcoal mb-4">{plan.reward}%</div>
                            
                            <ul className="space-y-3 mb-8 flex-1">
                                <li className="flex items-center text-sm text-charcoal/80">
                                    <Clock className="w-4 h-4 mr-2 text-charcoal/40" />
                                    <span>{plan.duration} Lock</span>
                                </li>
                                <li className="flex items-center text-sm text-charcoal/80">
                                    <Wallet className="w-4 h-4 mr-2 text-charcoal/40" />
                                    <span>Min: {plan.min} HT</span>
                                </li>
                                <li className="flex items-start text-sm text-charcoal/80">
                                    <AlertCircle className="w-4 h-4 mr-2 text-charcoal/40 mt-0.5 shrink-0" />
                                    <span className="text-brown-light leading-snug">{plan.penalty}% penalty on rewards if unstaked early</span>
                                </li>
                            </ul>
                            
                            <button 
                                onClick={() => {
                                    setSelectedPlan(plan);
                                    setStep(0);
                                    setAmount("");
                                    setError("");
                                }}
                                disabled={!account}
                                className={`w-full py-3 rounded-full font-medium transition-colors text-sm ${plan.featured ? 'bg-charcoal text-white hover:bg-charcoal/90' : 'bg-bg-secondary text-charcoal hover:bg-border-subtle'}`}
                            >
                                {account ? "Select Plan" : "Connect Wallet"}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Calculator */}
            <div className="bg-charcoal rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-2xl font-display font-bold text-white mb-2">Reward Estimator</h2>
                        <p className="text-white/50 mb-8 text-sm">Calculate your potential returns before staking. Note that early withdrawals will incur a penalty on the earned reward.</p>
                        
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">Stake Amount (HT)</label>
                                <div className="relative">
                                    <input 
                                        type="number"
                                        value={calcAmount}
                                        onChange={(e) => setCalcAmount(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-gold transition-colors"
                                        placeholder="e.g. 1000"
                                    />
                                    <div className="absolute right-4 top-3 text-white/30 font-medium">HT</div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">Duration</label>
                                <div className="grid grid-cols-5 gap-2">
                                    {PLANS.map(p => (
                                        <button 
                                            key={p.id}
                                            onClick={() => setCalcPlan(p)}
                                            className={`py-2 text-xs font-medium rounded-lg transition-colors border ${calcPlan.id === p.id ? 'bg-gold/20 border-gold text-gold' : 'bg-transparent border-white/10 text-white/50 hover:border-white/30'}`}
                                        >
                                            {p.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-white/60">Principal</span>
                                <span className="text-white font-medium">{calcAmount || "0"} HT</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-white/60">Fixed Reward Rate</span>
                                <span className="text-gold font-bold">+{calcPlan.reward}%</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-white/60">Lock Duration</span>
                                <span className="text-white">{calcPlan.duration}</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-white/60">Estimated Reward</span>
                                <span className="text-green-400 font-medium">
                                    +{calcAmount ? ((Number(calcAmount) * calcPlan.reward) / 100).toFixed(2) : "0.00"} HT
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-white font-medium">Value at Maturity</span>
                                <span className="text-2xl font-display font-bold text-white">
                                    {calcAmount ? (Number(calcAmount) + (Number(calcAmount) * calcPlan.reward) / 100).toFixed(2) : "0.00"} <span className="text-base text-white/50">HT</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stake Modal */}
            {selectedPlan && (
                <div className="fixed inset-0 bg-charcoal/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden">
                        
                        {step === 3 ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                                </div>
                                <h3 className="text-2xl font-display font-bold text-charcoal mb-2">Stake Successful</h3>
                                <p className="text-charcoal/60 mb-8">Your {amount} HT position is now active on Sepolia.</p>
                                
                                <div className="flex space-x-3">
                                    <button onClick={() => setSelectedPlan(null)} className="flex-1 bg-bg-secondary text-charcoal py-3 rounded-full font-medium hover:bg-border-subtle transition-colors">
                                        Close
                                    </button>
                                    <Link href="/dashboard" className="flex-1 bg-charcoal text-white py-3 rounded-full font-medium hover:bg-charcoal/90 transition-colors">
                                        View Dashboard
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h3 className="text-xl font-display font-bold text-charcoal mb-6">Stake in {selectedPlan.name} Plan</h3>
                                
                                {/* Stepper */}
                                <div className="flex items-center justify-between mb-8 relative">
                                    <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-border-subtle -z-10"></div>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 0 ? 'bg-gold text-charcoal shadow-md shadow-gold/20' : 'bg-bg-secondary text-charcoal/40 border border-border-subtle'}`}>1</div>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-gold text-charcoal shadow-md shadow-gold/20' : 'bg-bg-secondary text-charcoal/40 border border-border-subtle'}`}>2</div>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-gold text-charcoal shadow-md shadow-gold/20' : 'bg-bg-secondary text-charcoal/40 border border-border-subtle'}`}>3</div>
                                </div>

                                <div className="text-center mb-6 text-sm font-medium text-charcoal/60">
                                    {step === 0 && "Enter Stake Amount"}
                                    {step === 1 && "Approve HT (Check Wallet)"}
                                    {step === 2 && "Confirm Staking (Check Wallet)"}
                                </div>

                                {error && <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 flex items-start"><AlertCircle className="w-4 h-4 mr-2 mt-0.5 shrink-0"/>{error}</div>}

                                <div className="mb-8">
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            disabled={step > 0}
                                            className="w-full bg-background border border-border-subtle rounded-xl py-4 px-4 text-charcoal text-lg font-medium focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all disabled:opacity-50"
                                            placeholder={`Min ${selectedPlan.min} HT`}
                                        />
                                        <div className="absolute right-4 top-4 text-charcoal/40 font-medium">HT</div>
                                    </div>
                                    {amount && !isNaN(Number(amount)) && (
                                        <div className="mt-4 p-4 bg-background rounded-xl border border-border-subtle text-sm">
                                            <div className="flex justify-between mb-2 text-charcoal/60">
                                                <span>Est. Reward ({selectedPlan.reward}%)</span>
                                                <span className="font-medium text-charcoal">+{((Number(amount) * selectedPlan.reward) / 100).toFixed(2)} HT</span>
                                            </div>
                                            <div className="flex justify-between mb-2 text-charcoal/60">
                                                <span>Lock Duration</span>
                                                <span className="font-medium text-charcoal">{selectedPlan.duration}</span>
                                            </div>
                                            <div className="flex justify-between mb-2 text-charcoal/60">
                                                <span>Maturity Date</span>
                                                <span className="font-medium text-charcoal">
                                                    {new Date(Date.now() + parseInt(selectedPlan.duration) * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>
                                            <div className="flex justify-between pt-2 mt-2 border-t border-border-subtle font-medium text-charcoal">
                                                <span>Total at Maturity</span>
                                                <span>{(Number(amount) + (Number(amount) * selectedPlan.reward) / 100).toFixed(2)} HT</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="flex space-x-3">
                                    <button 
                                        onClick={() => setSelectedPlan(null)} 
                                        disabled={loading} 
                                        className="w-1/3 bg-bg-secondary text-charcoal py-3 rounded-full font-medium hover:bg-border-subtle disabled:opacity-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleStakeFlow} 
                                        disabled={loading || step > 0} 
                                        className="w-2/3 bg-charcoal text-white py-3 rounded-full font-medium hover:bg-charcoal/90 disabled:opacity-50 flex items-center justify-center transition-colors"
                                    >
                                        {loading ? (
                                            <span className="flex items-center"><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2"></div> Processing...</span>
                                        ) : "Approve & Stake"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

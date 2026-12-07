"use client";
import React from "react";
import Link from "next/link";
import { ShieldCheck, TrendingUp, Lock, ArrowRight } from "lucide-react";

export default function Home() {
    return (
        <div className="bg-background min-h-screen relative overflow-hidden">
            {/* Subtle background elements */}
            <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-gold/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-brown/5 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32 relative z-10 min-h-[80vh] flex flex-col justify-center">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    
                    {/* Left Column */}
                    <div className="space-y-8">
                        <div className="inline-flex items-center space-x-2 bg-white/50 border border-gold/30 px-3 py-1.5 rounded-full shadow-sm backdrop-blur-sm">
                            <div className="w-2 h-2 rounded-full bg-gold animate-pulse"></div>
                            <span className="text-xs font-medium tracking-wide text-brown uppercase">Premium HT Staking</span>
                        </div>
                        
                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-charcoal leading-[1.1] tracking-tight">
                            Stake HT.<br/>
                            Earn predictable <span className="text-gold">rewards.</span>
                        </h1>
                        
                        <p className="text-lg md:text-xl text-charcoal/70 max-w-lg leading-relaxed">
                            Choose your lock period, stake securely on Ethereum Sepolia, and track every position from one dashboard.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
                            <Link href="/staking" className="inline-flex justify-center items-center px-8 py-4 bg-charcoal hover:bg-charcoal/90 transition-colors text-white font-medium rounded-full text-lg shadow-xl shadow-charcoal/10 group">
                                Start Staking 
                                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link href="/dashboard" className="inline-flex justify-center items-center px-8 py-4 bg-white border border-border-subtle hover:border-gold/50 transition-colors text-charcoal font-medium rounded-full text-lg shadow-sm">
                                Explore Dashboard
                            </Link>
                        </div>
                    </div>

                    {/* Right Column - Visual Card */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-tr from-gold/20 to-transparent rounded-3xl blur-2xl transform rotate-3"></div>
                        <div className="relative bg-white rounded-3xl shadow-2xl shadow-charcoal/5 border border-border-subtle p-8 overflow-hidden">
                            {/* Decorative Top */}
                            <div className="flex justify-between items-center mb-8 border-b border-border-subtle pb-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 rounded-full bg-bg-secondary flex items-center justify-center">
                                        <TrendingUp className="w-4 h-4 text-gold" />
                                    </div>
                                    <span className="font-display font-semibold text-charcoal tracking-wide">HT STAKING</span>
                                </div>
                                <span className="bg-gold/10 text-gold-hover text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                    Example
                                </span>
                            </div>

                            <div className="space-y-6">
                                <div className="text-center space-y-1">
                                    <div className="text-5xl font-display font-bold text-charcoal">10.00%</div>
                                    <div className="text-sm font-medium text-brown-light uppercase tracking-widest">Fixed Reward</div>
                                </div>
                                
                                <div className="flex justify-center">
                                    <div className="inline-flex items-center space-x-2 bg-bg-secondary px-4 py-2 rounded-full">
                                        <Lock className="w-4 h-4 text-brown" />
                                        <span className="text-sm font-medium text-charcoal">365 Days Lock</span>
                                    </div>
                                </div>

                                <div className="h-px bg-gradient-to-r from-transparent via-border-subtle to-transparent my-6"></div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-charcoal/60">Your Stake</span>
                                        <span className="font-semibold text-charcoal">10,000 HT</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-charcoal/60">Est. Reward</span>
                                        <span className="font-bold text-green-600">+1,000 HT</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2 border-t border-dashed border-border-subtle">
                                        <span className="font-medium text-charcoal">Maturity Value</span>
                                        <span className="font-bold text-charcoal text-lg">11,000 HT</span>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <button disabled className="w-full bg-bg-secondary text-charcoal/40 font-medium py-3 rounded-xl border border-border-subtle cursor-not-allowed">
                                        Simulation Only
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Features / Trust Section */}
            <div className="bg-white border-t border-border-subtle py-20 relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-sm font-bold text-gold uppercase tracking-widest mb-2">Built for Transparent Staking</h2>
                        <h3 className="text-3xl font-display font-bold text-charcoal">Stake HT through transparent, upgradeable smart contracts on Ethereum Sepolia.</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        <div className="p-6 rounded-2xl bg-background border border-border-subtle hover:border-gold/50 transition-colors group">
                            <div className="w-12 h-12 rounded-xl bg-white border border-border-subtle flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <TrendingUp className="w-6 h-6 text-gold" />
                            </div>
                            <h4 className="text-xl font-display font-semibold text-charcoal mb-3">Fixed Term Rewards</h4>
                            <p className="text-charcoal/70 leading-relaxed">Lock your tokens for 1 day to 1 year. The longer you stake, the higher the reward rate (up to 10%).</p>
                        </div>
                        <div className="p-6 rounded-2xl bg-background border border-border-subtle hover:border-gold/50 transition-colors group">
                            <div className="w-12 h-12 rounded-xl bg-white border border-border-subtle flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Lock className="w-6 h-6 text-gold" />
                            </div>
                            <h4 className="text-xl font-display font-semibold text-charcoal mb-3">Early Withdrawal</h4>
                            <p className="text-charcoal/70 leading-relaxed">Need your tokens early? Unstake at any time with a transparent penalty strictly applied to your earned rewards.</p>
                        </div>
                        <div className="p-6 rounded-2xl bg-background border border-border-subtle hover:border-gold/50 transition-colors group">
                            <div className="w-12 h-12 rounded-xl bg-white border border-border-subtle flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <ShieldCheck className="w-6 h-6 text-gold" />
                            </div>
                            <h4 className="text-xl font-display font-semibold text-charcoal mb-3">Enterprise Architecture</h4>
                            <p className="text-charcoal/70 leading-relaxed">Built on OpenZeppelin UUPS upgradeable architecture with ReentrancyGuard and role-based access control.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

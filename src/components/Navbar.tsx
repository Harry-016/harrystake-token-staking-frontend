"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWeb3 } from "@/context/Web3Context";
import { Wallet, ChevronDown, Activity, ShieldCheck } from "lucide-react";

export default function Navbar() {
    const { account, balance, connectWallet, disconnectWallet, network } = useWeb3();
    const pathname = usePathname();
    const adminWallet = process.env.NEXT_PUBLIC_ADMIN_WALLET?.toLowerCase();

    const navLinks = [
        { name: "Dashboard", href: "/dashboard" },
        { name: "Stake", href: "/staking" },
        { name: "Faucet", href: "/faucet" },
        { name: "History", href: "/history" },
    ];

    if (account && adminWallet && account.toLowerCase() === adminWallet) {
        navLinks.push({ name: "Admin", href: "/admin" });
    }

    return (
        <nav className="bg-card border-b border-border-subtle sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center space-x-2 group">
                            <div className="w-8 h-8 bg-charcoal rounded flex items-center justify-center transition-transform group-hover:scale-105">
                                <div className="w-3 h-3 bg-gold rounded-sm"></div>
                            </div>
                            <span className="font-display font-bold text-xl tracking-tight text-charcoal">
                                HarryStake
                            </span>
                        </Link>
                    </div>

                    {/* Center Nav */}
                    <div className="hidden md:flex items-center space-x-8">
                        {navLinks.map(link => {
                            const isActive = pathname === link.href;
                            return (
                                <Link 
                                    key={link.name} 
                                    href={link.href}
                                    className={`text-sm font-medium transition-colors border-b-2 py-8 -mb-[2px] ${
                                        isActive 
                                            ? "border-gold text-charcoal" 
                                            : "border-transparent text-charcoal/60 hover:text-charcoal hover:border-border-subtle"
                                    }`}
                                >
                                    {link.name}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right side (Wallet & Network) */}
                    <div className="flex items-center space-x-4">
                        {network !== 11155111 && account ? (
                            <div className="hidden sm:flex items-center px-3 py-1.5 bg-red-50 text-red-600 rounded-full text-xs font-medium border border-red-100">
                                <Activity className="w-3 h-3 mr-1" /> Wrong Network
                            </div>
                        ) : null}

                        {account ? (
                            <div className="flex items-center bg-bg-secondary rounded-full p-1 border border-border-subtle">
                                <div className="hidden sm:flex items-center px-3 text-sm font-medium text-charcoal">
                                    <div className="w-4 h-4 bg-gold rounded-full mr-2 flex items-center justify-center">
                                        <span className="text-[8px] font-bold text-charcoal">HT</span>
                                    </div>
                                    {Number(balance).toFixed(2)}
                                </div>
                                <button 
                                    onClick={disconnectWallet} 
                                    className="flex items-center space-x-2 bg-charcoal hover:bg-charcoal/90 transition-colors text-white text-sm font-medium py-2 px-4 rounded-full shadow-sm"
                                >
                                    <div className="w-2 h-2 rounded-full bg-green-400 mr-1 animate-pulse"></div>
                                    <span>Sepolia</span>
                                    <span className="text-white/40 mx-1">|</span>
                                    <span>{account.substring(0, 6)}...{account.substring(38)}</span>
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={connectWallet} 
                                className="flex items-center space-x-2 bg-gold hover:bg-gold-hover transition-colors text-charcoal font-semibold py-2.5 px-6 rounded-full shadow-sm text-sm"
                            >
                                <Wallet className="w-4 h-4" />
                                <span>Connect Wallet</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

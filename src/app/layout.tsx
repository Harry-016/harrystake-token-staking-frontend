import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import "./globals.css";
import { Web3Provider } from "@/context/Web3Context";
import Navbar from "@/components/Navbar";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "HarryStake | Premium Defi",
  description: "Professional Blockchain Staking Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} ${spaceGrotesk.variable} antialiased text-charcoal bg-background min-h-screen flex flex-col`}>
        <Web3Provider>
          <Navbar />
          <main className="flex-grow w-full">
            {children}
          </main>
          
          {/* Professional Footer */}
          <footer className="bg-charcoal text-white/70 py-12 border-t border-white/10 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="md:col-span-2">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-6 h-6 rounded-sm bg-gold"></div>
                    <span className="text-xl font-display font-bold text-white tracking-tight">HarryStake</span>
                  </div>
                  <p className="text-sm max-w-sm">Premium HT staking on Ethereum Sepolia.</p>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-4 text-sm uppercase tracking-wider">Protocol</h4>
                  <ul className="space-y-2 text-sm">
                    <li><a href="/dashboard" className="hover:text-gold transition-colors">Dashboard</a></li>
                    <li><a href="/staking" className="hover:text-gold transition-colors">Stake</a></li>
                    <li><a href="/history" className="hover:text-gold transition-colors">History</a></li>
                    <li><a href="/admin" className="hover:text-gold transition-colors">Admin</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-4 text-sm uppercase tracking-wider">Contracts</h4>
                  <ul className="space-y-2 text-sm">
                    <li><a href="#" className="hover:text-gold transition-colors">Harry Token</a></li>
                    <li><a href="#" className="hover:text-gold transition-colors">Staking Proxy</a></li>
                    <li className="mt-4 pt-4 border-t border-white/10 text-xs text-white/50">
                      Network: Ethereum Sepolia
                    </li>
                  </ul>
                </div>
              </div>
              <div className="mt-12 pt-8 border-t border-white/10 text-xs flex justify-between items-center">
                <p>&copy; {new Date().getFullYear()} HarryStake.</p>
                <div className="flex space-x-4">
                  <span className="flex items-center text-green-400"><span className="w-2 h-2 rounded-full bg-green-400 mr-2"></span> System Operational</span>
                </div>
              </div>
            </div>
          </footer>
        </Web3Provider>
      </body>
    </html>
  );
}


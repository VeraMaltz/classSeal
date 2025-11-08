"use client";

import { useEffect, useState } from "react";
import { BrowserProvider } from "ethers";
import { Wallet, CheckCircle, Zap, AlertCircle } from "lucide-react";
import { truncateAddress } from "@/lib/utils";

export function ConnectWallet(props: { onConnected: (p: BrowserProvider, a: `0x${string}`) => void }) {
  const [address, setAddress] = useState<`0x${string}` | undefined>(undefined);
  const [provider, setProvider] = useState<BrowserProvider | undefined>(undefined);
  const [connecting, setConnecting] = useState(false);
  const [chainId, setChainId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const initProvider = async () => {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        const p = new BrowserProvider((window as any).ethereum);
        setProvider(p);

        // 尝试恢复已连接的账户
        try {
          const accounts = await p.send("eth_accounts", []);
          if (accounts.length > 0) {
            setAddress(accounts[0] as `0x${string}`);
            props.onConnected(p, accounts[0] as `0x${string}`);
            
            // 获取 chainId
            const network = await p.getNetwork();
            setChainId(network.chainId.toString());
          }
        } catch (e) {
          console.warn("Failed to restore wallet connection:", e);
        }

        // 监听账户变化
        (window as any).ethereum.on?.("accountsChanged", async (accounts: string[]) => {
          if (accounts.length === 0) {
            setAddress(undefined);
            setChainId(undefined);
          } else {
            const newAddr = accounts[0] as `0x${string}`;
            setAddress(newAddr);
            const network = await p.getNetwork();
            setChainId(network.chainId.toString());
            props.onConnected(p, newAddr);
          }
        });

        // 监听链切换
        (window as any).ethereum.on?.("chainChanged", async () => {
          if (address) {
            const network = await p.getNetwork();
            setChainId(network.chainId.toString());
          }
        });

        // 监听连接状态
        (window as any).ethereum.on?.("connect", async (info: any) => {
          console.log("Wallet connected:", info);
        });

        (window as any).ethereum.on?.("disconnect", () => {
          setAddress(undefined);
          setChainId(undefined);
        });
      }
    };

    initProvider();
  }, []);

  const connect = async () => {
    if (!provider) return;
    setConnecting(true);
    try {
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress() as `0x${string}`;
      const network = await provider.getNetwork();
      setAddress(addr);
      setChainId(network.chainId.toString());
      props.onConnected(provider, addr);
    } catch (e: any) {
      console.error("Failed to connect:", e);
    } finally {
      setConnecting(false);
    }
  };

  const getChainName = (id: string | undefined): string => {
    if (!id) return "Unknown";
    switch (id) {
      case "1": return "Ethereum";
      case "11155111": return "Sepolia";
      case "31337": return "Localhost";
      default: return `Chain ${id}`;
    }
  };

  if (address) {
    return (
      <div className="cyber-card p-4 space-y-3 animate-slide-up">
        {/* Status Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-2 h-2 rounded-full bg-cyber-green shadow-neon-green animate-pulse-neon" />
              <div className="absolute inset-0 w-2 h-2 rounded-full bg-cyber-green animate-ping" />
            </div>
            <span className="text-xs text-cyber-green font-bold uppercase tracking-wider">已连接</span>
          </div>
          <CheckCircle className="w-4 h-4 text-cyber-green" />
        </div>

        {/* Chain Info */}
        {chainId && (
          <div className="holo-badge text-xs">
            <Zap className="w-3 h-3 text-cyber-blue" />
            <span className="text-cyan-300">{getChainName(chainId)}</span>
          </div>
        )}

        {/* Address Display */}
        <div className="relative group">
          <div className="cyber-input font-mono text-sm text-center cursor-default py-2.5 group-hover:border-cyber-purple/50 transition-all">
            <span className="bg-gradient-to-r from-cyber-blue to-cyber-purple bg-clip-text text-transparent font-bold">
              {truncateAddress(address, 8, 6)}
            </span>
          </div>
          
          {/* Hover Effect Border */}
          <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyber-blue/20 via-cyber-purple/20 to-cyber-pink/20 animate-shimmer" />
          </div>
        </div>

        {/* Security Indicator */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-cyan-400/70">
          <div className="w-1 h-1 rounded-full bg-cyber-blue animate-pulse" />
          <span>端到端加密连接</span>
          <div className="w-1 h-1 rounded-full bg-cyber-purple animate-pulse" style={{animationDelay: '0.5s'}} />
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={!provider || connecting}
      className="w-full neon-button flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
    >
      {/* Animated Background Pulse */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyber-purple/20 via-cyber-blue/20 to-cyber-pink/20 opacity-0 group-hover:opacity-100 transition-opacity animate-shimmer" />
      
      {/* Icon */}
      <div className="relative z-10">
        {connecting ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : provider ? (
          <Wallet className="w-5 h-5 group-hover:animate-pulse" />
        ) : (
          <AlertCircle className="w-5 h-5" />
        )}
      </div>
      
      {/* Text */}
      <span className="relative z-10 text-base font-bold tracking-wide">
        {connecting ? "连接中..." : provider ? "连接钱包" : "未检测到钱包"}
      </span>

      {/* Corner Decorations */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/30 group-hover:border-white/60 transition-colors" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white/30 group-hover:border-white/60 transition-colors" />
    </button>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  Award, 
  GraduationCap, 
  Menu, 
  X,
  Zap,
  Shield,
  Activity
} from "lucide-react";
import { ConnectWallet } from "./wallet/ConnectWallet";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "课堂", icon: Home, color: "cyan" },
    { href: "/my-attendance", label: "我的凭证", icon: Award, color: "pink" },
    { href: "/instructor", label: "讲师台", icon: GraduationCap, color: "purple" },
  ];

  const NavContent = () => (
    <>
      {/* Logo Section with Hologram Effect */}
      <div className="p-6 border-b border-cyber-blue/20 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyber-purple/10 to-cyber-blue/10 animate-float-slow" />
        
        <Link href="/" className="relative flex items-center gap-3 group z-10">
          <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-cyber-purple to-cyber-blue flex items-center justify-center shadow-neon-purple group-hover:shadow-neon-blue transition-all duration-500 group-hover:scale-110 group-hover:rotate-6">
            {/* Inner Glow */}
            <div className="absolute inset-1 bg-cyber-darker/50 rounded-lg" />
            <Zap className="w-7 h-7 text-white relative z-10 group-hover:animate-pulse-neon" />
            {/* Rotating Glow Effect */}
            <div className="absolute inset-0 rounded-xl opacity-50 group-hover:opacity-100 transition-opacity">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-cyber-blue via-transparent to-cyber-purple animate-glow-rotate" />
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-neon bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink bg-clip-text text-transparent">
              Class Seal
            </h1>
            <div className="flex items-center gap-2 text-xs text-cyan-300/70 font-medium mt-0.5">
              <Activity className="w-3 h-3 animate-pulse" />
              <span>FHE 加密系统</span>
            </div>
          </div>
        </Link>

        {/* Decorative Lines */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-blue to-transparent opacity-50" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 relative">
        {/* Scan Line Effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-cyber-blue/30 to-transparent animate-scan-line" />
        </div>

        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href as any}
              onClick={() => setIsOpen(false)}
              className={cn(
                "relative flex items-center gap-4 px-5 py-4 rounded-xl font-semibold transition-all duration-300 overflow-hidden group",
                "before:absolute before:inset-0 before:bg-gradient-to-r before:opacity-0 before:transition-opacity before:duration-300",
                isActive
                  ? "bg-gradient-to-r from-cyber-purple/30 to-cyber-blue/30 text-white shadow-neon-purple border border-cyber-blue/50"
                  : "text-cyan-300/80 hover:text-white border border-transparent hover:border-cyber-blue/30 hover:bg-cyber-dark/50"
              )}
              style={{
                animationDelay: `${idx * 0.1}s`
              }}
            >
              {/* Active Indicator Glow */}
              {isActive && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyber-purple/20 via-cyber-blue/20 to-transparent animate-shimmer" />
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-cyber-blue to-cyber-purple shadow-neon-blue rounded-r" />
                </>
              )}

              {/* Icon with Glow */}
              <div className={cn(
                "relative z-10 p-2 rounded-lg transition-all duration-300",
                isActive 
                  ? "bg-gradient-to-br from-cyber-blue/20 to-cyber-purple/20 shadow-neon-blue" 
                  : "group-hover:bg-cyber-blue/10"
              )}>
                <Icon className={cn(
                  "w-5 h-5 transition-all duration-300",
                  isActive && "animate-pulse-neon"
                )} />
              </div>

              {/* Text */}
              <span className="relative z-10 text-base">{item.label}</span>

              {/* Hover Line Effect */}
              {!isActive && (
                <div className="absolute bottom-0 left-0 w-0 h-px bg-gradient-to-r from-cyber-blue to-cyber-purple group-hover:w-full transition-all duration-500" />
              )}

              {/* Corner Accents */}
              {isActive && (
                <>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyber-blue/50 rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyber-purple/50 rounded-bl-xl" />
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Connect Wallet Section */}
      <div className="p-6 border-t border-cyber-blue/20 relative">
        {/* Decorative Top Line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-purple to-transparent opacity-50" />
        
        {/* Security Badge */}
        <div className="mb-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-cyber-dark/50 border border-cyber-green/30">
          <Shield className="w-4 h-4 text-cyber-green animate-pulse" />
          <span className="text-xs text-cyber-green/90 font-medium">端到端加密</span>
        </div>

        <ConnectWallet onConnected={() => {}} />
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-6 left-6 z-50 w-14 h-14 rounded-xl neon-button flex items-center justify-center shadow-neon-purple"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-80 glass-panel border-r-2 border-cyber-blue/20 shadow-cyber-card z-40 flex-col overflow-hidden">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-grid-cyber" style={{ backgroundSize: '30px 30px' }} />
        </div>

        {/* Glowing Orbs */}
        <div className="absolute top-20 -left-20 w-40 h-40 bg-cyber-purple/20 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-20 -right-20 w-40 h-40 bg-cyber-blue/20 rounded-full blur-3xl animate-float-med" />

        <div className="relative z-10 flex flex-col h-full">
          <NavContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 bg-cyber-darker/90 backdrop-blur-md z-40 animate-slide-up"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Sidebar Panel */}
          <aside className="md:hidden fixed left-0 top-0 bottom-0 w-80 glass-panel border-r-2 border-cyber-blue/30 shadow-neon-blue z-50 flex flex-col overflow-hidden animate-slide-in-right">
            {/* Background Effects */}
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-grid-cyber" style={{ backgroundSize: '30px 30px' }} />
            <div className="absolute top-20 -left-20 w-40 h-40 bg-cyber-purple/20 rounded-full blur-3xl animate-float-slow" />
            <div className="absolute bottom-20 -right-20 w-40 h-40 bg-cyber-blue/20 rounded-full blur-3xl animate-float-med" />

            <div className="relative z-10 flex flex-col h-full">
              <NavContent />
            </div>
          </aside>
        </>
      )}
    </>
  );
}

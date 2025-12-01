"use client";

import { useEffect, useState } from "react";
import { BrowserProvider } from "ethers";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, ArrowRight, Sparkles, Clock, Zap, Shield, Activity, Radio } from "lucide-react";
import { createFhevmInstance, getClassSealAddress, getChainId, getContract } from "@/lib/fhevm";
import { loadAllMeta } from "@/lib/sessionMeta";

export default function HomePage() {
  const [provider, setProvider] = useState<BrowserProvider | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [instance, setInstance] = useState<any | undefined>(undefined);
  const [contractAddress, setContractAddress] = useState<`0x${string}` | undefined>(undefined);
  const [metaMap, setMetaMap] = useState<Record<string, any>>({});
  const [sessions, setSessions] = useState<Array<{
    sessionId: string;
    courseId: string;
    instructor: string;
  }>>([]);

  useEffect(() => {
    const init = async () => {
      if (typeof (window as any).ethereum !== "undefined") {
        const p = new BrowserProvider((window as any).ethereum);
        setProvider(p);
        try {
          const id = await getChainId(p);
          setChainId(id);
          const i = await createFhevmInstance(p);
          setInstance(i);
          const addr = getClassSealAddress(id);
          setContractAddress(addr);
        } catch (e: any) {
          console.error("Init error:", e);
        }
      }
    };
    init();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetaMap(loadAllMeta());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!provider || !contractAddress) return;
    let mounted = true;

    const loadSessions = async () => {
      try {
        const c = getContract(contractAddress, provider) as any;
        const filter = c.filters.LessonOpened();
        const latest = await provider.getBlockNumber();
        const logs = await c.queryFilter(filter, 0, latest);
        
        const chainSessions = logs.map((l: any) => {
          const { lessonId, courseId, instructor } = l.args;
          return {
            sessionId: String(lessonId),
            courseId: String(courseId),
            instructor: String(instructor),
          };
        });

        const localMeta = loadAllMeta();
        const localIds = Object.keys(localMeta).filter(id => id.startsWith("0x") && id.length === 66);
        
        const localChecks = await Promise.all(
          localIds.map(async (id) => {
            try {
              const s = await c.lessons(id);
              if (s?.exists) {
                return {
                  sessionId: id,
                  courseId: s.courseId || localMeta[id]?.courseId || "0x",
                  instructor: s.instructor || "",
                };
              }
            } catch (err) {
              console.error("Check session error:", err);
            }
            return null;
          })
        );

        const sessionMap = new Map<string, any>();
        chainSessions.forEach((s: any) => sessionMap.set(s.sessionId, s));
        localChecks.forEach((s) => {
          if (s && !sessionMap.has(s.sessionId)) {
            sessionMap.set(s.sessionId, s);
          }
        });

        const finalSessions = Array.from(sessionMap.values()).reverse();
        if (mounted) {
          setSessions(finalSessions);
        }

        const handler = (lessonId: string, courseId: string, instructor: string) => {
          setSessions((prev) => {
            if (prev.find((s) => s.sessionId === lessonId)) return prev;
            return [{ sessionId: lessonId, courseId, instructor }, ...prev];
          });
        };
        c.on(filter, handler);

        return () => {
          c.removeAllListeners(filter);
        };
      } catch (e) {
        console.error("Load sessions error:", e);
      }
    };

    loadSessions();

    return () => {
      mounted = false;
    };
  }, [provider, contractAddress]);

  return (
    <div className="space-y-12 relative">
      {/* Hero Section with Cyberpunk Theme */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative"
      >
        <div className="cyber-card p-12 text-center space-y-8 overflow-hidden scan-line-wrapper">
          {/* Animated Background Orbs */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyber-purple/20 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyber-blue/20 rounded-full blur-3xl animate-float-med" style={{animationDelay: '1s'}} />
          
          {/* Title */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="relative z-10"
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-cyber-dark/50 border border-cyber-blue/30 mb-6 backdrop-blur-sm">
              <Shield className="w-5 h-5 text-cyber-blue animate-pulse-neon" />
              <span className="text-sm font-bold text-cyber-blue uppercase tracking-wider">全同态加密 FHE</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-black mb-6">
              <span className="text-neon inline-block animate-pulse-neon">
                Class Seal
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-cyan-300/80 max-w-3xl mx-auto leading-relaxed font-light">
              零知识证明出勤 · 位置时间全加密 · 链上隐私保护
            </p>
          </motion.div>

          {/* Status Badges */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-4 flex-wrap relative z-10"
          >
            {chainId && (
              <div className="holo-badge">
                <Zap className="w-4 h-4 text-cyber-blue" />
                <span className="text-sm font-bold text-cyan-300">Chain: {chainId}</span>
              </div>
            )}
            {instance && (
              <div className="holo-badge">
                <Activity className="w-4 h-4 text-cyber-green animate-pulse" />
                <span className="text-sm font-bold text-cyan-300">FHEVM 在线</span>
              </div>
            )}
            {contractAddress && (
              <div className="holo-badge">
                <Radio className="w-4 h-4 text-cyber-purple" />
                <span className="text-sm font-bold text-cyan-300">智能合约已连接</span>
              </div>
            )}
          </motion.div>

          {/* Decorative Elements */}
          <div className="absolute top-4 left-4 w-20 h-20 border-t-2 border-l-2 border-cyber-blue/30 rounded-tl-3xl" />
          <div className="absolute bottom-4 right-4 w-20 h-20 border-b-2 border-r-2 border-cyber-purple/30 rounded-br-3xl" />
        </div>
      </motion.div>

      {/* Sessions Grid */}
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-purple to-cyber-blue flex items-center justify-center shadow-neon-purple">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-neon">
                可用课堂
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
                <span className="text-sm text-cyan-400">{sessions.length} 个活跃</span>
              </div>
            </div>
          </div>
          
          <Link href="/instructor">
            <button className="neon-button px-6 py-3 flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span>创建课堂</span>
            </button>
          </Link>
        </div>

        {/* Empty State */}
        {sessions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="cyber-card p-20 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyber-purple/5 to-cyber-blue/5 animate-float-slow" />
            <div className="relative z-10">
              <div className="w-32 h-32 mx-auto mb-8 rounded-3xl bg-gradient-to-br from-cyber-purple/20 to-cyber-blue/20 flex items-center justify-center shadow-neon-purple animate-pulse-neon">
                <Calendar className="w-16 h-16 text-cyber-blue" />
              </div>
              <p className="text-2xl text-cyan-300/70 font-light">暂无可用课堂</p>
              <p className="text-sm text-cyan-400/50 mt-2">成为首位创建课堂的讲师</p>
            </div>
          </motion.div>
        ) : (
          /* Sessions Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {sessions.map((s, idx) => {
              const meta = metaMap[s.sessionId] || {};
              const displayName = meta.name || "未命名课程";
              const subject = meta.subject || "科目（已加密）";
              const when =
                meta.start && meta.end
                  ? `${new Date(meta.start * 1000).toLocaleString()} - ${new Date(meta.end * 1000).toLocaleTimeString()}`
                  : "时间（已加密）";

              return (
                <motion.div
                  key={s.sessionId}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="cyber-card p-6 space-y-5 group relative overflow-hidden"
                >
                  {/* Hover Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-cyber-purple/0 via-cyber-blue/0 to-cyber-pink/0 group-hover:from-cyber-purple/10 group-hover:via-cyber-blue/10 group-hover:to-cyber-pink/10 transition-all duration-500" />
                  
                  {/* Header */}
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex-1 space-y-2">
                      <h3 className="text-xl font-bold text-white group-hover:text-neon transition-all duration-300">
                        {displayName}
                      </h3>
                      <div className="holo-badge text-xs">
                        <Sparkles className="w-3 h-3 text-cyber-purple" />
                        <span className="text-cyan-300">{subject}</span>
                      </div>
                    </div>
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyber-purple to-cyber-blue flex items-center justify-center shadow-neon-purple group-hover:shadow-neon-blue group-hover:scale-110 transition-all duration-300">
                      <Zap className="w-7 h-7 text-white animate-pulse" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-3 text-sm relative z-10">
                    <div className="flex items-start gap-3 text-cyan-300/90">
                      <Clock className="w-5 h-5 text-cyber-yellow flex-shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{when}</span>
                    </div>
                    <div className="flex items-start gap-3 text-cyan-300/90">
                      <MapPin className="w-5 h-5 text-cyber-pink flex-shrink-0 mt-0.5" />
                      <span className="leading-relaxed">
                        {meta?.radius ? `地理围栏 ~${meta.radius}m（已加密）` : "位置（已加密）"}
                      </span>
                    </div>
                  </div>

                  {/* Session ID */}
                  <div className="relative z-10">
                    <div className="px-3 py-2 rounded-lg bg-cyber-dark/50 border border-cyber-blue/20">
                      <p className="text-xs text-cyan-400/60 font-mono truncate">
                        ID: {s.sessionId.slice(0, 20)}...
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Link href={`/session/${s.sessionId}`} className="block relative z-10">
                    <button className="w-full neon-button flex items-center justify-center gap-2">
                      <span className="font-bold">开始签到</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </Link>

                  {/* Corner Decorations */}
                  <div className="absolute top-2 right-2 w-8 h-8 border-t border-r border-cyber-blue/30 group-hover:border-cyber-purple/60 transition-colors" />
                  <div className="absolute bottom-2 left-2 w-8 h-8 border-b border-l border-cyber-purple/30 group-hover:border-cyber-blue/60 transition-colors" />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

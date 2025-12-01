"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, JsonRpcSigner, ethers } from "ethers";
import { motion } from "framer-motion";
import { Plus, Eye, Loader2, TrendingUp, Award, Zap, Shield, Layers, Terminal } from "lucide-react";
import { createFhevmInstance, getClassSealAddress, getChainId, getContract, userDecryptUint } from "@/lib/fhevm";
import { loadAllMeta, saveMeta } from "@/lib/sessionMeta";

type CreatedLesson = {
  id: string;
  courseId: string;
  name: string;
  subject?: string;
  start?: number;
  end?: number;
  created: boolean;
  aggregateHandle?: string;
  aggregateClear?: string;
};

export default function InstructorPage() {
  const [provider, setProvider] = useState<BrowserProvider | undefined>(undefined);
  const [address, setAddress] = useState<`0x${string}` | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [instance, setInstance] = useState<any | undefined>(undefined);
  const [contractAddress, setContractAddress] = useState<`0x${string}` | undefined>(undefined);
  const [signer, setSigner] = useState<JsonRpcSigner | undefined>(undefined);
  const [status, setStatus] = useState<string>("");
  const [creating, setCreating] = useState(false);

  const [courseName, setCourseName] = useState<string>("");
  const [subject, setSubject] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [centerLat, setCenterLat] = useState<string>("");
  const [centerLng, setCenterLng] = useState<string>("");
  const [radiusMeters, setRadiusMeters] = useState<string>("");

  const [lessons, setLessons] = useState<CreatedLesson[]>([]);

  useEffect(() => {
    const init = async () => {
      if (typeof window.ethereum !== "undefined") {
        const p = new BrowserProvider(window.ethereum as any);
        setProvider(p);
        const s = await p.getSigner();
        setSigner(s);
        const a = await s.getAddress() as `0x${string}`;
        setAddress(a);
        const id = await getChainId(p);
        setChainId(id);
        const addr = getClassSealAddress(id);
        setContractAddress(addr);
        setStatus("初始化 FHEVM...");
        try {
          const i = await createFhevmInstance(p);
          setInstance(i);
          setStatus("系统就绪");
        } catch (e: any) {
          setStatus("FHEVM 初始化失败: " + e?.message);
        }
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!provider || !contractAddress || !address) return;
    let mounted = true;
    let c: any = null;
    const run = async () => {
      try {
        setStatus("加载课堂列表...");
        c = getContract(contractAddress, provider) as any;
        const filter = c.filters.LessonOpened(null, null, address);
        const latest = await provider.getBlockNumber();
        const logs = await c.queryFilter(filter, 0, latest);
        const metas = loadAllMeta();
        const items: CreatedLesson[] = logs.map((l: any) => {
          const { lessonId, courseId } = l.args;
          const lid = String(lessonId);
          const meta = metas[lid];
          return {
            id: lid,
            courseId: String(courseId),
            name: meta?.name || "未命名课程",
            subject: meta?.subject,
            start: meta?.start,
            end: meta?.end,
            created: true
          };
        });
        const existingIds = new Set(items.map((it) => it.id));
        const localCandidates = Object.values(metas).filter((m: any) => !existingIds.has(m.sessionId || m.lessonId));
        try {
          const verifiedLocals = await Promise.all(
            localCandidates.map(async (m: any) => {
              try {
                const sid = m.sessionId || m.lessonId;
                if (!sid) return null;
                const s = await c.lessons(sid);
                const exists: boolean = s?.exists ?? Boolean(s?.[3]);
                if (!exists) return null;
                return {
                  id: sid,
                  courseId: m.courseId,
                  name: m.name || "未命名课程",
                  subject: m.subject,
                  start: m.start,
                  end: m.end,
                  created: true
                } as CreatedLesson;
              } catch {
                return null;
              }
            })
          );
          verifiedLocals.forEach((x) => x && items.push(x));
        } catch {}
        if (mounted) {
          setLessons(items.reverse());
          setStatus("系统就绪");
        }
        const handler = (lessonId: string, courseId: string, instr: string) => {
          if (instr.toLowerCase() !== address.toLowerCase()) return;
          const lid = String(lessonId);
          const meta = loadAllMeta()[lid];
          setLessons((prev) => {
            if (prev.find((r) => r.id === lid)) return prev;
            return [
              {
                id: lid,
                courseId: String(courseId),
                name: meta?.name || "未命名课程",
                subject: meta?.subject,
                start: meta?.start,
                end: meta?.end,
                created: true
              },
              ...prev
            ];
          });
        };
        c.on(filter, handler);
      } catch (e: any) {
        setStatus("加载失败: " + e?.message);
      }
    };
    run();
    return () => {
      mounted = false;
      if (c) {
        try {
          c.removeAllListeners(c.filters.LessonOpened(null, null, address));
        } catch {}
      }
    };
  }, [provider, contractAddress, address]);

  const derived = useCallback(() => {
    try {
      const s = Math.floor(new Date(startTime).getTime() / 1000);
      const e = Math.floor(new Date(endTime).getTime() / 1000);
      const lat = Math.round(parseFloat(centerLat) * 1e6);
      const lng = Math.round(parseFloat(centerLng) * 1e6);
      const r = Math.round(parseFloat(radiusMeters));

      const abi = ethers.AbiCoder.defaultAbiCoder();
      const policyEncoded = abi.encode(
        ["int32", "int32", "uint32", "uint64", "uint64"],
        [lat || 0, lng || 0, r || 0, s || 0, e || 0]
      );
      const policyHash = ethers.keccak256(policyEncoded);
      const courseId = ethers.keccak256(ethers.toUtf8Bytes(courseName || "未命名课程"));
      const lessonId = ethers.keccak256(
        abi.encode(["bytes32", "uint64", "uint64"], [courseId, s || 0, e || 0])
      );

      return { lessonId, courseId, policyHash, s, e };
    } catch {
      return { lessonId: "", courseId: "", policyHash: "", s: 0, e: 0 };
    }
  }, [courseName, startTime, endTime, centerLat, centerLng, radiusMeters])();

  const createLesson = useCallback(async () => {
    if (!provider || !contractAddress || !signer) {
      setStatus("请连接钱包");
      return;
    }
    if (!derived.lessonId || !derived.courseId || !derived.policyHash) {
      setStatus("请完成表单（课程名、时间窗、可选地理围栏）");
      return;
    }

    setCreating(true);
    setStatus("正在部署课堂...");

    try {
      const contract = getContract(contractAddress, provider);
      const c = new ethers.Contract(contract.target as string, contract.interface, signer);
      const tx = await c.openLesson(derived.lessonId, derived.courseId, derived.policyHash);
      setStatus("等待区块确认...");
      await tx.wait();
      setStatus("✓ 课堂创建成功！");

      const meta = {
        lessonId: derived.lessonId,
        sessionId: derived.lessonId,
        courseId: derived.courseId,
        name: courseName || "未命名课程",
        subject,
        description,
        start: derived.s,
        end: derived.e,
        centerLat: centerLat ? Math.round(parseFloat(centerLat) * 1e6) : undefined,
        centerLng: centerLng ? Math.round(parseFloat(centerLng) * 1e6) : undefined,
        radius: radiusMeters ? Math.round(parseFloat(radiusMeters)) : undefined,
      };

      saveMeta(meta);
      window.dispatchEvent(new CustomEvent("session-created", { detail: { sessionId: derived.lessonId } }));

      setLessons(prev => [
        {
          id: derived.lessonId,
          courseId: derived.courseId,
          name: courseName || "未命名课程",
          subject,
          start: derived.s,
          end: derived.e,
          created: true
        },
        ...prev,
      ]);

      setCourseName("");
      setSubject("");
      setDescription("");
      setStartTime("");
      setEndTime("");
      setCenterLat("");
      setCenterLng("");
      setRadiusMeters("");
    } catch (e: any) {
      setStatus("⚠ 创建失败: " + e?.message);
    } finally {
      setCreating(false);
    }
  }, [provider, contractAddress, signer, derived, courseName, subject, description, centerLat, centerLng, radiusMeters]);

  const fetchAggregate = useCallback(async (lessonId: string) => {
    if (!provider || !contractAddress) return;
    setStatus(`获取聚合数据...`);
    try {
      const contract = getContract(contractAddress, provider);
      const handle = await contract.lessonTally(lessonId);
      setLessons(prev => prev.map(s =>
        s.id === lessonId ? { ...s, aggregateHandle: handle } : s
      ));
      setStatus(`已获取加密句柄`);
    } catch (e: any) {
      setStatus(`获取失败: ${e?.message}`);
    }
  }, [provider, contractAddress]);

  const decryptAggregate = useCallback(async (lessonId: string, handle: string) => {
    if (!instance || !contractAddress || !signer) return;
    setStatus(`解密中...`);
    try {
      const count = await userDecryptUint(instance, contractAddress, handle, signer);
      setLessons(prev => prev.map(s =>
        s.id === lessonId ? { ...s, aggregateClear: count.toString() } : s
      ));
      setStatus(`✓ 解密完成: ${count} 人`);
    } catch (e: any) {
      setStatus(`解密失败: ${e?.message}`);
    }
  }, [instance, contractAddress, signer]);

  return (
    <div className="space-y-8 relative">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-purple to-cyber-pink flex items-center justify-center shadow-neon-purple animate-pulse-neon">
            <Terminal className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-5xl font-black text-neon">讲师控制台</h1>
            <p className="text-lg text-cyan-400 mt-1">创建与管理加密课堂</p>
          </div>
        </div>
      </motion.div>

      {/* Status Bar */}
      {status && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="cyber-card p-5 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyber-blue/5 to-cyber-purple/5 animate-shimmer" />
          <div className="relative z-10 flex items-center gap-3">
            <Shield className="w-5 h-5 text-cyber-blue animate-pulse" />
            <p className="text-cyan-300 font-medium">{status}</p>
          </div>
        </motion.div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Create Form */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="cyber-card p-8 space-y-6 relative overflow-hidden scan-line-wrapper"
        >
          {/* Animated Background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyber-purple/10 rounded-full blur-3xl animate-float-slow" />
          
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-purple to-cyber-blue flex items-center justify-center shadow-neon-purple">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">新建课堂</h2>
              <p className="text-sm text-cyan-400/70">全同态加密 · 链上存储</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <Zap className="w-3 h-3" />
                课程名称
              </label>
              <input
                value={courseName}
                onChange={e => setCourseName(e.target.value)}
                placeholder="密码学导论"
                className="cyber-input"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <Layers className="w-3 h-3" />
                科目
              </label>
              <input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="计算机科学"
                className="cyber-input"
              />
            </div>
          </div>

          <div className="space-y-2 relative z-10">
            <label className="text-sm font-bold text-cyan-300">简短描述</label>
            <input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="可选"
              className="cyber-input"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300">开始时间</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="cyber-input"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300">结束时间</label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="cyber-input"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300">中心纬度</label>
              <input
                value={centerLat}
                onChange={e => setCenterLat(e.target.value)}
                placeholder="37.7749"
                className="cyber-input"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300">中心经度</label>
              <input
                value={centerLng}
                onChange={e => setCenterLng(e.target.value)}
                placeholder="-122.4194"
                className="cyber-input"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-cyan-300">半径(米)</label>
              <input
                value={radiusMeters}
                onChange={e => setRadiusMeters(e.target.value)}
                placeholder="150"
                className="cyber-input"
              />
            </div>
          </div>

          {derived.lessonId && (
            <div className="p-4 rounded-xl bg-cyber-dark/70 border border-cyber-blue/30 font-mono text-xs text-cyan-400 space-y-2 relative z-10 backdrop-blur-sm">
              <div className="flex items-start gap-2">
                <span className="text-cyber-blue">课堂ID:</span>
                <span className="break-all">{derived.lessonId.slice(0, 20)}...</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-cyber-purple">课程ID:</span>
                <span className="break-all">{derived.courseId.slice(0, 20)}...</span>
              </div>
            </div>
          )}

          <button
            onClick={createLesson}
            disabled={creating || !contractAddress}
            className="w-full neon-button flex items-center justify-center gap-3 disabled:opacity-50 relative z-10"
          >
            {creating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>部署中...</span>
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                <span>创建课堂</span>
              </>
            )}
          </button>
        </motion.div>

        {/* Lessons List */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="cyber-card p-8 space-y-6 relative overflow-hidden"
        >
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyber-blue/10 rounded-full blur-3xl animate-float-med" />
          
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-green to-emerald-500 flex items-center justify-center shadow-neon-green">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">我的课堂</h2>
              <p className="text-sm text-cyan-400/70">加密出勤统计</p>
            </div>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto relative z-10 pr-2">
            {lessons.map((lesson) => (
              <div
                key={lesson.id}
                className="p-5 rounded-2xl bg-gradient-to-br from-cyber-dark/80 to-cyber-darker/90 border border-cyber-blue/20 space-y-3 hover:border-cyber-purple/40 hover:shadow-neon-purple transition-all relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyber-purple/0 to-cyber-blue/0 group-hover:from-cyber-purple/5 group-hover:to-cyber-blue/5 transition-all" />
                
                <div className="flex items-start justify-between relative z-10">
                  <div className="flex-1">
                    <div className="font-bold text-lg text-white">{lesson.name}</div>
                    {lesson.subject && (
                      <div className="text-xs text-cyan-400/70 mt-1">{lesson.subject}</div>
                    )}
                  </div>
                  {lesson.aggregateClear && (
                    <div className="px-4 py-2 rounded-full bg-gradient-to-r from-cyber-green/80 to-emerald-500/80 text-white text-sm font-bold shadow-neon-green">
                      {lesson.aggregateClear} 人
                    </div>
                  )}
                </div>
                <div className="text-xs text-cyan-400/50 font-mono truncate relative z-10">
                  {lesson.id.slice(0, 30)}...
                </div>
                {lesson.aggregateClear ? (
                  <div className="text-sm text-cyber-green font-medium flex items-center gap-2 relative z-10">
                    <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
                    已解密
                  </div>
                ) : lesson.aggregateHandle ? (
                  <button
                    onClick={() => decryptAggregate(lesson.id, lesson.aggregateHandle!)}
                    className="w-full neon-button py-2 flex items-center justify-center gap-2 text-sm relative z-10"
                  >
                    <Eye className="w-4 h-4" />
                    解密统计
                  </button>
                ) : (
                  <button
                    onClick={() => fetchAggregate(lesson.id)}
                    className="w-full px-4 py-2 rounded-xl bg-cyber-dark/50 border border-cyber-blue/30 text-cyan-300 font-semibold hover:border-cyber-purple/50 hover:shadow-neon-blue transition-all flex items-center justify-center gap-2 text-sm relative z-10"
                  >
                    <TrendingUp className="w-4 h-4" />
                    获取统计
                  </button>
                )}
              </div>
            ))}
            {lessons.length === 0 && (
              <div className="text-center py-16 text-cyan-400/50 relative z-10">
                <Award className="w-20 h-20 mx-auto mb-4 opacity-20" />
                <p>还未创建课堂</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, JsonRpcSigner } from "ethers";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Loader2, Eye, Award, Sparkles } from "lucide-react";
import { createFhevmInstance, getClassSealAddress, getChainId, getContract, userDecryptBoolean } from "@/lib/fhevm";
import { loadAllMeta } from "@/lib/sessionMeta";

type AttendanceRecord = {
  sessionId: string;
  courseName: string;
  date: string;
  handle?: string;
  decrypted?: boolean;
  attended?: boolean;
};

export default function MyAttendancePage() {
  const [provider, setProvider] = useState<BrowserProvider | undefined>(undefined);
  const [address, setAddress] = useState<`0x${string}` | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [instance, setInstance] = useState<any | undefined>(undefined);
  const [contractAddress, setContractAddress] = useState<`0x${string}` | undefined>(undefined);
  const [signer, setSigner] = useState<JsonRpcSigner | undefined>(undefined);
  const [status, setStatus] = useState<string>("");
  const [decrypting, setDecrypting] = useState<string | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const init = async () => {
      if (typeof (window as any).ethereum !== "undefined") {
        const p = new BrowserProvider((window as any).ethereum);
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
          setStatus("就绪");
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
        setStatus("加载你的出勤记录...");
        c = getContract(contractAddress, provider) as any;
        const filter = c.filters.PresenceStamped(null, address);
        const latest = await provider.getBlockNumber();
        const logs = await c.queryFilter(filter, 0, latest);
        const seen = new Set<string>();
        const metas = loadAllMeta();
        const items: AttendanceRecord[] = [];
        logs.forEach((l: any) => {
          const { lessonId } = l.args;
          const sid = String(lessonId);
          if (seen.has(sid)) return;
          seen.add(sid);
          const meta = metas[sid];
          const courseName = meta?.name || "未命名课程";
          const date = meta?.start
            ? `${new Date(meta.start * 1000).toLocaleString()}`
            : "时间（已加密）";
          items.push({ sessionId: sid, courseName, date });
        });
        if (mounted) {
          setRecords(items.reverse());
          setStatus("就绪");
        }
        const handler = (lessonId: string, student: string) => {
          if (student.toLowerCase() !== address.toLowerCase()) return;
          const sid = String(lessonId);
          const meta = loadAllMeta()[sid];
          setRecords((prev) => {
            if (prev.find((r) => r.sessionId === sid)) return prev;
            return [
              {
                sessionId: sid,
                courseName: meta?.name || "未命名课程",
                date: meta?.start ? `${new Date(meta.start * 1000).toLocaleString()}` : "时间（已加密）",
              },
              ...prev,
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
          c.removeAllListeners(c.filters.PresenceStamped(null, null));
        } catch {}
      }
    };
  }, [provider, contractAddress, address]);

  const decryptAttendance = useCallback(async (sessionId: string) => {
    if (!provider || !address || !instance || !contractAddress || !signer) {
      setStatus("请连接钱包");
      return;
    }

    setDecrypting(sessionId);
    setStatus(`获取加密记录...`);

    try {
      const contract = getContract(contractAddress, signer);
      const handle = await contract.mySeal(sessionId);

      setStatus(`使用用户密钥解密...`);
      const attended = await userDecryptBoolean(instance, contractAddress, handle, signer);

      setRecords(prev => prev.map(r =>
        r.sessionId === sessionId
          ? { ...r, handle, decrypted: true, attended }
          : r
      ));
      setStatus(`解密完成`);
    } catch (e: any) {
      setStatus(`解密失败: ${e?.message}`);
    } finally {
      setDecrypting(null);
    }
  }, [provider, address, instance, contractAddress, signer]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <h1 className="text-5xl font-bold text-gradient">我的凭证</h1>
        <p className="text-xl text-gray-600">
          查看你的加密出勤记录，只有你能解密它们。
        </p>
      </motion.div>

      {status && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-3d p-5"
        >
          <p className="text-gray-700 font-medium">{status}</p>
        </motion.div>
      )}

      <div className="text-lg text-gray-500 font-medium">
        找到 <span className="text-brand-orange font-bold">{records.length}</span> 条记录
      </div>

      <div className="space-y-6">
        {records.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card-3d p-16 text-center"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-warm/10 flex items-center justify-center">
              <Award className="w-12 h-12 text-brand-orange" />
            </div>
            <p className="text-xl text-gray-500">暂无出勤记录</p>
          </motion.div>
        ) : (
          records.map((record, idx) => (
            <motion.div
              key={record.sessionId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="card-3d p-8 space-y-6"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <h3 className="text-2xl font-bold text-gray-800">{record.courseName}</h3>
                  <p className="text-gray-500">{record.date}</p>
                  <p className="text-xs text-gray-400 font-mono truncate">{record.sessionId}</p>
                </div>
                {record.decrypted && (
                  record.attended ? (
                    <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-button">
                      <CheckCircle2 className="w-6 h-6" />
                      <span className="text-lg font-bold">已出勤</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-gradient-to-r from-red-400 to-pink-500 text-white shadow-button">
                      <XCircle className="w-6 h-6" />
                      <span className="text-lg font-bold">未出勤</span>
                    </div>
                  )
                )}
              </div>

              {/* Content */}
              {record.decrypted ? (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
                  <div className="flex items-center gap-3 mb-3">
                    <Sparkles className="w-5 h-5 text-green-600" />
                    <p className="text-sm font-semibold text-green-700">出勤凭证已验证并解密</p>
                  </div>
                  <p className="text-xs text-gray-500 font-mono">
                    句柄: {record.handle?.slice(0, 20)}...
                  </p>
                </div>
              ) : (
                <button
                  onClick={() => decryptAttendance(record.sessionId)}
                  disabled={decrypting === record.sessionId || !instance}
                  className="w-full btn-gradient py-4 flex items-center justify-center gap-3 disabled:opacity-40"
                >
                  {decrypting === record.sessionId ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="text-lg font-semibold">解密中...</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-5 h-5" />
                      <span className="text-lg font-semibold">解密出勤凭证</span>
                    </>
                  )}
                </button>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

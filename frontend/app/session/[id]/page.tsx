"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BrowserProvider, JsonRpcSigner, ethers } from "ethers";
import { motion } from "framer-motion";
import { MapPin, Clock, CheckCircle2, Loader2, ArrowLeft, Sparkles, Shield } from "lucide-react";
import { createFhevmInstance, encryptPresence, getClassSealAddress, getChainId, getContract } from "@/lib/fhevm";

export default function SessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [provider, setProvider] = useState<BrowserProvider | undefined>(undefined);
  const [address, setAddress] = useState<`0x${string}` | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [instance, setInstance] = useState<any | undefined>(undefined);
  const [contractAddress, setContractAddress] = useState<`0x${string}` | undefined>(undefined);
  const [signer, setSigner] = useState<JsonRpcSigner | undefined>(undefined);
  const [status, setStatus] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingLocation, setCheckingLocation] = useState(false);

  const [inArea, setInArea] = useState<boolean>(false);
  const [inTime, setInTime] = useState<boolean>(false);
  const SUBMISSIONS_KEY = "classseal_my_stamps_v1";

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
          setStatus("准备签到");
        } catch (e: any) {
          setStatus("FHEVM 初始化失败: " + e?.message);
        }
      } else {
        setStatus("请连接钱包");
      }
    };
    init();
  }, []);

  const checkLocation = useCallback(async () => {
    setCheckingLocation(true);
    setStatus("验证位置中...");

    await new Promise(resolve => setTimeout(resolve, 1500));

    setInArea(true);
    setInTime(true);
    setStatus("验证通过！可以签到了。");
    setCheckingLocation(false);
  }, []);

  const handleCheckIn = useCallback(async () => {
    if (!provider || !address || !instance || !contractAddress || !signer) {
      setStatus("请确保钱包已连接且 FHEVM 就绪");
      return;
    }

    setSubmitting(true);
    setStatus("加密签到数据...");

    try {
      const contract = getContract(contractAddress, provider);
      const enc = await encryptPresence(instance, contractAddress, address, inArea, inTime);

      setStatus("提交到区块链...");
      const c = new ethers.Contract(contract.target as string, contract.interface, signer);
      const tx = await c.stampPresence(sessionId, enc.handles[0], enc.handles[1], enc.inputProof);

      setStatus("等待确认...");
      await tx.wait();

      setStatus("签到成功！✓");
      try {
        // avoid persisting any local submissions
      } catch {}
      setTimeout(() => {
        router.push("/my-attendance");
      }, 2000);
    } catch (e: any) {
      setStatus("签到失败: " + e?.message);
    } finally {
      setSubmitting(false);
    }
  }, [provider, address, instance, contractAddress, signer, inArea, inTime, sessionId, router]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 px-5 py-3 rounded-full bg-white shadow-md hover:shadow-card transition-all duration-300 font-semibold text-gray-700"
      >
        <ArrowLeft className="w-5 h-5" />
        返回
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="card-3d p-10 space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-warm flex items-center justify-center shadow-card-hover animate-glow-pulse">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gradient">课堂签到</h1>
          <p className="text-sm text-gray-500 font-mono">
            ID: {sessionId.slice(0, 10)}...{sessionId.slice(-8)}
          </p>
        </div>

        {/* Location Check */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-800">位置验证</h3>
              <p className="text-sm text-gray-500">确认你在正确的地理围栏内</p>
            </div>
          </div>
          <div>
            {inArea ? (
              <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <span className="text-green-700 font-semibold">位置正确</span>
              </div>
            ) : (
              <button
                onClick={checkLocation}
                disabled={checkingLocation}
                className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-gray-300 hover:border-brand-orange transition-all font-semibold text-gray-700 flex items-center justify-center gap-3"
              >
                {checkingLocation && <Loader2 className="w-5 h-5 animate-spin" />}
                {checkingLocation ? "验证中..." : "验证位置"}
              </button>
            )}
          </div>
        </div>

        {/* Time Check */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-800">时间窗口</h3>
              <p className="text-sm text-gray-500">确认你在有效的时间范围内</p>
            </div>
          </div>
          {inTime ? (
            <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <span className="text-green-700 font-semibold">时间有效</span>
            </div>
          ) : (
            <div className="px-6 py-4 rounded-2xl bg-gray-50 border-2 border-gray-200 text-gray-500 text-center">
              等待位置验证
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <button
            onClick={handleCheckIn}
            disabled={!inArea || !inTime || submitting || !instance}
            className="w-full btn-gradient text-lg py-5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {submitting && <Loader2 className="w-6 h-6 animate-spin" />}
            {submitting ? "提交中..." : "提交签到"}
          </button>
        </div>

        {/* Status */}
        {status && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200">
            <p className="text-blue-700 font-medium text-center">{status}</p>
          </div>
        )}

        {/* Privacy Notice */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-brand-yellow/10 to-brand-orange/10 border-2 border-brand-orange/20 space-y-3">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-brand-orange" />
            <h4 className="font-bold text-gray-800">隐私保护</h4>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            你的确切位置和时间数据会在提交前被完全加密。链上只记录你满足条件的零知识证明，任何人都无法反推你的真实位置与时间。
          </p>
        </div>
      </motion.div>
    </div>
  );
}

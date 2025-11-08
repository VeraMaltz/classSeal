import { BrowserProvider, JsonRpcSigner, JsonRpcProvider, Contract, ethers } from "ethers";
import { ClassSealABI } from "@/abi/ClassSealABI";
import { ClassSealAddresses } from "@/abi/ClassSealAddresses";
import precompiled from "@/lib/precompiled-fhevm-core-contracts-addresses.json";

type RelayerInstance = any;
type MockInstance = any;

export type FhevmInstance = RelayerInstance | MockInstance;

// Ensure we never load multiple copies of the Relayer SDK in the browser.
// Multiple copies lead to wasm class identity mismatches such as:
// "expected instance of Me" (TfheCompactPublicKey) thrown by wasm bindings.
let relayerSdkPromise: Promise<any> | null = null;

export async function getChainId(provider: BrowserProvider | JsonRpcProvider): Promise<number> {
  const network = await provider.getNetwork();
  return Number(network.chainId);
}

export function getClassSealAddress(chainId: number): `0x${string}` | undefined {
  const entry = (ClassSealAddresses as any)[String(chainId)];
  return entry?.address && entry.address !== ethers.ZeroAddress ? entry.address : undefined;
}

async function loadRelayerSdkBundle(): Promise<any> {
  if (relayerSdkPromise) return relayerSdkPromise;
  // Import ESM web build which directly exports initSDK/createInstance,
  // avoiding reliance on window.relayerSDK globals.
  relayerSdkPromise = import("@zama-fhe/relayer-sdk/web").then((m) => m as any);
  return relayerSdkPromise;
}

export async function createFhevmInstance(provider: BrowserProvider | JsonRpcProvider): Promise<FhevmInstance> {
  const chainId = await getChainId(provider);
  if (chainId === 31337) {
    const localRpcUrl = "http://127.0.0.1:8545";
    const jsonRpc = new JsonRpcProvider(localRpcUrl);
    try {
      await jsonRpc.send("fhevm_relayer_metadata", []);
    } catch (e: any) {
      const msg =
        "FHEVM mock RPC not available on http://127.0.0.1:8545. Start Hardhat with @fhevm/hardhat-plugin.\n" +
        "Fix:\n" +
        "  cd action/contracts && npx hardhat node\n" +
        "Keep it running, then refresh the dapp.";
      console.error(msg, e);
      throw new Error(msg);
    }
    const { MockFhevmInstance } = await import("@fhevm/mock-utils");
    let meta: any;
    try {
      meta = await jsonRpc.send("fhevm_relayer_metadata", []);
    } catch {}
    const acl = meta?.ACLAddress ?? (precompiled as any).ACLAddress;
    const iv = meta?.InputVerifierAddress ?? (precompiled as any).InputVerifierAddress;
    const kms = meta?.KMSVerifierAddress ?? (precompiled as any).KMSVerifierAddress;
    if (!kms || typeof kms !== "string") {
      throw new Error("KMSVerifierAddress missing from relayer metadata and precompiled addresses");
    }
    let verifyingContractAddressInputVerification: `0x${string}` | undefined = (precompiled as any).VerifyingContractAddressInputVerification;
    try {
      const inputVerifierContract = new Contract(
        iv as `0x${string}`,
        [
          "function eip712Domain() external view returns (bytes1, string, string, uint256, address, bytes32, uint256[])",
        ],
        jsonRpc
      );
      const domain = await inputVerifierContract.eip712Domain();
      const addr = domain[4] as string;
      if (addr && addr.startsWith("0x")) {
        verifyingContractAddressInputVerification = addr as `0x${string}`;
      }
    } catch (e) {
      console.warn("Failed to query InputVerifier eip712Domain, falling back to precompiled mapping", e);
    }
    const gatewayChainId: number =
      (meta?.gatewayChainId as number) ??
      (meta?.chainId as number) ??
      55815;
    const instance = await (MockFhevmInstance as any).create(
      jsonRpc as any,
      jsonRpc as any,
      {
        aclContractAddress: acl,
        inputVerifierContractAddress: iv,
        kmsContractAddress: kms,
        verifyingContractAddressDecryption: (precompiled as any).VerifyingContractAddressDecryption,
        verifyingContractAddressInputVerification,
        chainId,
        gatewayChainId,
      },
      {
        inputVerifierProperties: {},
        kmsVerifierProperties: {},
      }
    );
    return instance;
  }
  const bundle = await loadRelayerSdkBundle();
  const sdk: any = (bundle as any)?.default ?? bundle;
  if (!sdk || !sdk.initSDK) {
    throw new Error("Relayer SDK failed to load (initSDK missing)");
  }
  await sdk.initSDK();
  const networkConfig = sdk.ZamaEthereumConfig ?? sdk.SepoliaConfig;
  const instance = await sdk.createInstance({
    ...networkConfig,
    network: (globalThis as any).ethereum ?? provider,
  });
  return instance;
}

export function getContract(address: `0x${string}`, signerOrProvider: JsonRpcSigner | BrowserProvider | JsonRpcProvider) {
  return new Contract(address, ClassSealABI.abi as any, signerOrProvider as any);
}

export async function encryptPresence(instance: FhevmInstance, contractAddress: `0x${string}`, userAddress: `0x${string}`, inArea: boolean, inTime: boolean) {
  const input = instance.createEncryptedInput(contractAddress, userAddress);
  input.addBool(inArea);
  input.addBool(inTime);
  const enc = await input.encrypt();
  return enc as { handles: string[]; inputProof: string };
}

export async function userDecryptBoolean(instance: FhevmInstance, contractAddress: `0x${string}`, handle: string, signer: JsonRpcSigner): Promise<boolean> {
  const coerceBoolean = (v: any): boolean => {
    if (typeof v === "boolean") return v;
    if (typeof v === "string") {
      const s = v.toLowerCase();
      if (s === "true" || s === "1") return true;
      if (s === "false" || s === "0") return false;
    }
    if (typeof v === "number") return v !== 0;
    if (typeof v === "bigint") return v !== 0n;
    return Boolean(v);
  };
  try {
    if (instance.userDecrypt) {
      const pkpair = instance.generateKeypair();
      const eip712 = instance.createEIP712(pkpair.publicKey, [contractAddress], Math.floor(Date.now()/1000), 365);
      const signature = await signer.signTypedData(eip712.domain, { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification }, eip712.message);
      const res = await instance.userDecrypt(
        [{ handle, contractAddress }],
        pkpair.privateKey,
        pkpair.publicKey,
        signature,
        [contractAddress],
        await signer.getAddress(),
        eip712.message.startTimestamp,
        (eip712.message as any).durationDays
      );
      const out = res[handle];
      return coerceBoolean(out);
    }
  } catch (e) {
    console.warn("userDecrypt failed, trying publicDecrypt fallback:", e);
  }
  try {
    const res = await instance.publicDecrypt([handle]);
    const v = res[handle];
    return coerceBoolean(v);
  } catch (e2) {
    console.error("Both userDecrypt and publicDecrypt failed:", e2);
    return false;
  }
}

export async function userDecryptUint(instance: FhevmInstance, contractAddress: `0x${string}`, handle: string, signer: JsonRpcSigner): Promise<bigint> {
  try {
    if (instance.userDecrypt) {
      const pkpair = instance.generateKeypair();
      const eip712 = instance.createEIP712(pkpair.publicKey, [contractAddress], Math.floor(Date.now()/1000), 365);
      const signature = await signer.signTypedData(eip712.domain, { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification }, eip712.message);
      const res = await instance.userDecrypt(
        [{ handle, contractAddress }],
        pkpair.privateKey,
        pkpair.publicKey,
        signature,
        [contractAddress],
        await signer.getAddress(),
        eip712.message.startTimestamp,
        (eip712.message as any).durationDays
      );
      const v = res[handle];
      if (typeof v === "bigint") return v;
      return BigInt(v);
    }
  } catch (e) {
    console.warn("userDecrypt failed, trying publicDecrypt fallback:", e);
  }
  try {
    const res = await instance.publicDecrypt([handle]);
    const v = res[handle];
    return typeof v === "bigint" ? v : BigInt(v ?? 0);
  } catch (e2) {
    console.error("Both userDecrypt and publicDecrypt failed:", e2);
    return 0n;
  }
}



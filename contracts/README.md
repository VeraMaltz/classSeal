# Class Seal Contracts (FHEVM)

## 前置条件
- Node.js 18+
- 包管理器：pnpm / npm / yarn
- Sepolia RPC、私钥、Etherscan API Key（用于验证）

## 安装
```
pnpm install
```

## 编译
```
pnpm build
```

## 本地(可选)
```
npx hardhat node
pnpm deploy:localhost
```

## 部署到 Sepolia
设置环境变量：
```
export PRIVATE_KEY="你的私钥"
export ETHERSCAN_API_KEY="你的EtherscanKey"
export SEPOLIA_RPC="https://ethereum-sepolia-rpc.publicnode.com"
```
部署：
```
pnpm deploy:sepolia
```



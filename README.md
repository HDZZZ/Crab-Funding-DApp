# Crab Funding DApp (Learning Demo)

一个学习性质的 Web3 前端项目：  
以“众筹养大闸蟹，成功后回馈捐献者”为场景，演示 React + ethers.js 与智能合约交互流程。

## 项目亮点

- 首页完整项目介绍（目标、权益、流程、里程碑、FAQ）
- 首次进入高科技落地页（Intro Gate）
- 全站动效系统（转场、点击反馈、卡片悬浮、背景动态）
- 钱包连接（MetaMask）
- Sepolia 合约读写：
  - `raise()`：捐款
  - `checkDonation(address)`：查询捐款
  - `refund(address)`：退款
  - `withdraw(address)`：提取

## 合约信息

- Network: `Sepolia (11155111)`
- Contract: `0xE039E4EEE4b28d7DB61993F04b3096f2CcB06D58`

## 路由

- `/`：项目首页
- `/wallet`：众筹操作台
- `/ethers`：RPC 连通测试页

## 本地运行

1. 安装依赖
```bash
npm install
```

2. 启动开发环境
```bash
npm start
```

3. 生产构建
```bash
npm run build
```

## 环境变量（可选）

可在 `.env` 中配置：

```bash
REACT_APP_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

不配置时，项目会使用默认 Sepolia 公共 RPC。

## 低成本部署（Vercel）

本项目已包含 `vercel.json`（用于前端路由重写），可直接部署到 Vercel 免费计划。

简要流程：

1. 推送代码到 GitHub
2. Vercel 导入仓库
3. 构建配置：
   - Build Command: `npm run build`
   - Output Directory: `build`
4. 点击 Deploy，得到 `*.vercel.app` 链接

## 注意事项

- 这是学习 Demo，不是商业项目，不构成真实履约承诺。
- 请勿在前端硬编码主网私钥。
- 建议仅使用测试网账户进行演示。

import { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import "./index.css";

const CONTRACT_ADDRESS = "0xE039E4EEE4b28d7DB61993F04b3096f2CcB06D58";
const SEPOLIA_CHAIN_ID = 11155111n;
const SEPOLIA_CHAIN_HEX = "0xaa36a7";
const CONTRACT_ABI = [
  "function owner() view returns (address)",
  "function deadline() view returns (uint256)",
  "function checkDonation(address) view returns (uint256)",
  "function raise() payable",
  "function refund(address)",
  "function withdraw(address)",
];

function Wallet() {
  const rpcUrl =
    process.env.REACT_APP_SEPOLIA_RPC_URL?.trim() ||
    "https://ethereum-sepolia-rpc.publicnode.com";

  const readProvider = useMemo(() => new ethers.JsonRpcProvider(rpcUrl), [rpcUrl]);
  const readContract = useMemo(
    () => new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider),
    [readProvider]
  );

  const [walletAddress, setWalletAddress] = useState("");
  const [walletEth, setWalletEth] = useState("0");
  const [project, setProject] = useState({
    owner: "",
    deadline: 0,
    deadlineISO: "",
    contractBalanceEth: "0",
    userDonationEth: "0",
    contractMetricEth: "0",
  });
  const [donateEth, setDonateEth] = useState("0.01");
  const [targetAddress, setTargetAddress] = useState("");
  const [queryAddress, setQueryAddress] = useState("");
  const [queryDonationEth, setQueryDonationEth] = useState("0");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [lastTxHash, setLastTxHash] = useState("");

  const formatEth = (value) => Number(value || 0).toFixed(4);
  const countdownSeconds = Math.max(0, project.deadline - Math.floor(Date.now() / 1000));
  const countdownDays = (countdownSeconds / 86400).toFixed(1);

  const getInjectedEthereum = () => /** @type {any} */ (window).ethereum;

  const formatAddress = (addr) => {
    if (!addr) return "-";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const readUnknownMetric = useCallback(async () => {
    const raw = await readProvider.call({
      to: CONTRACT_ADDRESS,
      data: "0x953e4079",
    });
    if (!raw || raw === "0x") return "0";
    const [value] = ethers.AbiCoder.defaultAbiCoder().decode(["uint256"], raw);
    return ethers.formatEther(value);
  }, [readProvider]);

  const refreshProjectData = useCallback(
    async (addressForDonation = "") => {
      const [owner, deadlineBn, contractBalanceWei, metricEth] = await Promise.all([
        readContract.owner(),
        readContract.deadline(),
        readProvider.getBalance(CONTRACT_ADDRESS),
        readUnknownMetric(),
      ]);

      let userDonationWei = 0n;
      if (addressForDonation) {
        userDonationWei = await readContract.checkDonation(addressForDonation);
      }

      const deadlineNumber = Number(deadlineBn);
      setProject({
        owner,
        deadline: deadlineNumber,
        deadlineISO: new Date(deadlineNumber * 1000).toISOString(),
        contractBalanceEth: ethers.formatEther(contractBalanceWei),
        userDonationEth: ethers.formatEther(userDonationWei),
        contractMetricEth: metricEth,
      });
    },
    [readContract, readProvider, readUnknownMetric]
  );

  const refreshWalletEth = useCallback(
    async (address) => {
      const wei = await readProvider.getBalance(address);
      setWalletEth(ethers.formatEther(wei));
    },
    [readProvider]
  );

  const ensureSepolia = useCallback(
    async (provider) => {
      const network = await provider.getNetwork();
      if (network.chainId === SEPOLIA_CHAIN_ID) return;
      const ethereum = getInjectedEthereum();
      try {
        await ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: SEPOLIA_CHAIN_HEX }],
        });
      } catch (e) {
        const code = /** @type {any} */ (e).code;
        if (code !== 4902) {
          throw e;
        }
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: SEPOLIA_CHAIN_HEX,
              chainName: "Sepolia",
              nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
              rpcUrls: [rpcUrl],
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            },
          ],
        });
      }
    },
    [rpcUrl]
  );

  const connectWallet = async () => {
    try {
      setPending(true);
      setError("");
      const ethereum = getInjectedEthereum();
      if (!ethereum) {
        throw new Error("未检测到钱包插件，请安装 MetaMask。");
      }
      const provider = new ethers.BrowserProvider(ethereum);
      await provider.send("eth_requestAccounts", []);
      await ensureSepolia(provider);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      setWalletAddress(signerAddress);
      setTargetAddress(signerAddress);
      setQueryAddress(signerAddress);
      await Promise.all([refreshWalletEth(signerAddress), refreshProjectData(signerAddress)]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
    } finally {
      setPending(false);
    }
  };

  const handleDonate = async () => {
    try {
      setPending(true);
      setError("");
      setLastTxHash("");
      if (!walletAddress) {
        throw new Error("请先连接钱包。");
      }
      if (!donateEth.trim() || Number(donateEth) <= 0) {
        throw new Error("请输入有效捐款金额。");
      }
      const provider = new ethers.BrowserProvider(getInjectedEthereum());
      await ensureSepolia(provider);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.raise({ value: ethers.parseEther(donateEth) });
      setLastTxHash(tx.hash);
      await tx.wait();
      await Promise.all([refreshProjectData(walletAddress), refreshWalletEth(walletAddress)]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
    } finally {
      setPending(false);
    }
  };

  const handleRefund = async () => {
    try {
      setPending(true);
      setError("");
      setLastTxHash("");
      if (!walletAddress) {
        throw new Error("请先连接钱包。");
      }
      const target = ethers.getAddress((targetAddress || walletAddress).trim());
      const provider = new ethers.BrowserProvider(getInjectedEthereum());
      await ensureSepolia(provider);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.refund(target);
      setLastTxHash(tx.hash);
      await tx.wait();
      await Promise.all([refreshProjectData(walletAddress), refreshWalletEth(walletAddress)]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
    } finally {
      setPending(false);
    }
  };

  const handleWithdraw = async () => {
    try {
      setPending(true);
      setError("");
      setLastTxHash("");
      if (!walletAddress) {
        throw new Error("请先连接钱包。");
      }
      const target = ethers.getAddress((targetAddress || walletAddress).trim());
      const provider = new ethers.BrowserProvider(getInjectedEthereum());
      await ensureSepolia(provider);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.withdraw(target);
      setLastTxHash(tx.hash);
      await tx.wait();
      await Promise.all([refreshProjectData(walletAddress), refreshWalletEth(walletAddress)]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
    } finally {
      setPending(false);
    }
  };

  const handleQueryDonation = async () => {
    try {
      setPending(true);
      setError("");
      const target = ethers.getAddress((queryAddress || walletAddress).trim());
      const donationWei = await readContract.checkDonation(target);
      setQueryDonationEth(ethers.formatEther(donationWei));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
    } finally {
      setPending(false);
    }
  };

  useEffect(() => {
    void refreshProjectData(walletAddress);
  }, [refreshProjectData, walletAddress]);

  return (
    <div className="wallet-page">
      <section className="wallet-hero reveal-1">
        <p className="chip">Sepolia Live</p>
        <h1>大闸蟹众筹计划</h1>
        <p>
          众筹用于蟹苗、饲料、水质监测和冷链配送。养殖成功后，按周期向全部捐献者免费发放大闸蟹。
        </p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={connectWallet} disabled={pending}>
            {walletAddress ? "已连接钱包" : "连接 MetaMask"}
          </button>
          <button className="btn-ghost" onClick={() => refreshProjectData(walletAddress)} disabled={pending}>
            刷新链上状态
          </button>
        </div>
      </section>

      <section className="stats-grid reveal-2">
        <article className="stat-card">
          <h3>合约余额</h3>
          <p>{formatEth(project.contractBalanceEth)} ETH</p>
        </article>
        <article className="stat-card">
          <h3>我的捐款</h3>
          <p>{formatEth(project.userDonationEth)} ETH</p>
        </article>
        <article className="stat-card">
          <h3>截止倒计时</h3>
          <p>{countdownDays} 天</p>
        </article>
        <article className="stat-card">
          <h3>我的钱包</h3>
          <p>{formatEth(walletEth)} ETH</p>
        </article>
      </section>

      <section className="panel reveal-3">
        <h2>众筹信息</h2>
        <div className="info-grid">
          <p>合约地址: {formatAddress(CONTRACT_ADDRESS)}</p>
          <p>Owner: {formatAddress(project.owner)}</p>
          <p>截止时间(UTC): {project.deadlineISO || "-"}</p>
          <p>我的地址: {formatAddress(walletAddress)}</p>
          <p>节点: {rpcUrl}</p>
          <p>链上统计值: {formatEth(project.contractMetricEth)} ETH</p>
        </div>
      </section>

      <section className="action-grid">
        <article className="panel reveal-4">
          <h2>我要捐款</h2>
          <div className="field-row">
            <input value={donateEth} onChange={(e) => setDonateEth(e.target.value)} placeholder="输入 ETH 金额" />
            <button className="btn-primary" onClick={handleDonate} disabled={pending}>
              raise()
            </button>
          </div>
        </article>

        <article className="panel reveal-5">
          <h2>退款 / 提取</h2>
          <div className="field-row">
            <input
              value={targetAddress}
              onChange={(e) => setTargetAddress(e.target.value)}
              placeholder="目标地址，默认当前地址"
            />
          </div>
          <div className="hero-actions">
            <button className="btn-ghost" onClick={handleRefund} disabled={pending}>
              refund(address)
            </button>
            <button className="btn-ghost" onClick={handleWithdraw} disabled={pending}>
              withdraw(address)
            </button>
          </div>
        </article>

        <article className="panel reveal-6">
          <h2>查询捐款记录</h2>
          <div className="field-row">
            <input value={queryAddress} onChange={(e) => setQueryAddress(e.target.value)} placeholder="输入地址" />
            <button className="btn-ghost" onClick={handleQueryDonation} disabled={pending}>
              checkDonation(address)
            </button>
          </div>
          <p className="hint">当前查询: {formatEth(queryDonationEth)} ETH</p>
        </article>
      </section>

      {lastTxHash ? (
        <section className="panel">
          <p>
            最近交易:{" "}
            <a href={`https://sepolia.etherscan.io/tx/${lastTxHash}`} target="_blank" rel="noreferrer">
              {formatAddress(lastTxHash)}
            </a>
          </p>
        </section>
      ) : null}

      {error ? (
        <section className="panel panel-error">
          <p>{error}</p>
        </section>
      ) : null}
    </div>
  );
}

export default Wallet;

import "./App.css";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import EthersInit from "./EthersInit";
import Wallet from "./pages/wallet";
import deployImage from "./assets/milestones/deploy.svg";
import farmingImage from "./assets/milestones/farming.svg";
import rewardImage from "./assets/milestones/reward.svg";

function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <p className="home-tag">Crab Farm DAO · Learning Demo</p>
        <h1>大闸蟹养殖众筹平台</h1>
        <p>
          一个学习性质的 Web3 Demo。资金流、捐献记录和退款规则由智能合约托管，目标是模拟一个“养殖成功后向捐献者免费发蟹”的社区项目。
        </p>
        <div className="home-cards">
          <article>
            <h3>项目目标</h3>
            <p>在 Sepolia 上演示“募资 -> 养殖 -> 回馈”全流程。</p>
          </article>
          <article>
            <h3>透明机制</h3>
            <p>捐献、退款、提取均可在链上追踪，数据公开可验证。</p>
          </article>
          <article>
            <h3>学习重点</h3>
            <p>钱包连接、合约交互、交易回执、状态刷新和 UI 呈现。</p>
          </article>
        </div>
      </section>

      <section className="home-section">
        <h2>资金目标与用途</h2>
        <div className="list-grid">
          <article>
            <h3>目标 1：基础养殖投入</h3>
            <p>用于蟹苗采购、池塘整备、防逃围网和基础水循环设备。</p>
          </article>
          <article>
            <h3>目标 2：周期养护</h3>
            <p>用于饲料补给、水质监测、增氧设备维护与病害预防。</p>
          </article>
          <article>
            <h3>目标 3：回馈配送</h3>
            <p>用于成熟期分拣、冷链包装和捐献者回馈配送演练。</p>
          </article>
        </div>
      </section>

      <section className="home-section">
        <h2>捐献者权益（示例规则）</h2>
        <div className="rights-table">
          <div>
            <h3>青蟹支持者</h3>
            <p>捐献 ≥ 0.01 ETH：获得基础回馈资格与项目更新推送。</p>
          </div>
          <div>
            <h3>金钳支持者</h3>
            <p>捐献 ≥ 0.05 ETH：获得优先发放批次和额外纪念权益。</p>
          </div>
          <div>
            <h3>湖主支持者</h3>
            <p>捐献 ≥ 0.1 ETH：获得全年回馈名单优先权与限定周边。</p>
          </div>
        </div>
        <p className="home-note">
          说明：以上仅用于学习演示，不构成真实商业承诺。实际项目应提供完整法律条款与履约细则。
        </p>
      </section>

      <section className="home-section">
        <h2>参与流程</h2>
        <ol className="step-list">
          <li>连接钱包并切换到 Sepolia 网络。</li>
          <li>在众筹面板输入 ETH 金额，调用 `raise()` 完成捐献。</li>
          <li>通过 `checkDonation(address)` 实时查看地址对应捐献记录。</li>
          <li>项目到期后依据条件执行 `refund(address)` 或 `withdraw(address)`。</li>
          <li>根据捐献记录生成“免费发蟹名单”（Demo 展示逻辑）。</li>
        </ol>
      </section>

      <section className="home-section">
        <h2>里程碑（示例）</h2>
        <div className="timeline timeline-premium">
          <article className="milestone-card milestone-1">
            <img src={deployImage} alt="部署与上链阶段插图" loading="lazy" />
            <div className="milestone-content">
              <p className="time">Phase 01 · 第 1 周</p>
              <h3>上线众筹合约</h3>
              <p>完成部署、钱包连接、交易确认与链上状态同步。</p>
              <p className="milestone-meta">关键词：部署完成 / 数据公开 / 流程打通</p>
            </div>
            <div className="milestone-line">
              <span style={{ width: "100%" }} />
            </div>
          </article>
          <article className="milestone-card milestone-2">
            <img src={farmingImage} alt="养殖与运维阶段插图" loading="lazy" />
            <div className="milestone-content">
              <p className="time">Phase 02 · 第 2-4 周</p>
              <h3>模拟养殖阶段</h3>
              <p>追踪投入使用、水质运维和养护日志，持续更新阶段数据。</p>
              <p className="milestone-meta">关键词：养殖监测 / 成本管理 / 周报发布</p>
            </div>
            <div className="milestone-line">
              <span style={{ width: "72%" }} />
            </div>
          </article>
          <article className="milestone-card milestone-3">
            <img src={rewardImage} alt="回馈与发放阶段插图" loading="lazy" />
            <div className="milestone-content">
              <p className="time">Phase 03 · 第 5 周+</p>
              <h3>回馈发放演示</h3>
              <p>按捐献记录生成回馈名单，演示周期性“免费发蟹”流程。</p>
              <p className="milestone-meta">关键词：权益兑现 / 发放批次 / 可追踪回执</p>
            </div>
            <div className="milestone-line">
              <span style={{ width: "26%" }} />
            </div>
          </article>
        </div>
      </section>

      <section className="home-section">
        <h2>风险与声明</h2>
        <ul className="risk-list">
          <li>这是学习型 Demo，资产为测试网代币，不具备现实价值。</li>
          <li>智能合约交互存在误操作风险，请先小额测试。</li>
          <li>“免费发蟹”仅为场景化示例，不代表真实商业履约。</li>
          <li>请勿在前端保存真实主网私钥，推荐仅使用钱包插件签名。</li>
        </ul>
      </section>

      <section className="home-section">
        <h2>FAQ</h2>
        <div className="faq-list">
          <article>
            <h3>Q: 为什么用 Sepolia？</h3>
            <p>A: 便于零成本学习交易流程、观察链上数据和调试前端逻辑。</p>
          </article>
          <article>
            <h3>Q: 什么时候可以退款？</h3>
            <p>A: 由合约条件决定，到期后可尝试调用 `refund(address)`。</p>
          </article>
          <article>
            <h3>Q: 如何确认我捐献成功？</h3>
            <p>A: 交易上链后可查看 tx hash，或用 `checkDonation(address)` 查询。</p>
          </article>
        </div>
      </section>
    </div>
  );
}

function App() {
  const location = useLocation();
  const [introVisible, setIntroVisible] = useState(true);
  const [introReady, setIntroReady] = useState(false);
  const [introLeaving, setIntroLeaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIntroReady(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const handleEnterSite = () => {
    setIntroLeaving(true);
    setTimeout(() => setIntroVisible(false), 520);
  };

  return (
    <div className="app-shell">
      {introVisible ? (
        <section className={`intro-gate ${introLeaving ? "intro-leave" : ""}`}>
          <div className="intro-grid">
            <div className="intro-main">
              <p className="intro-chip">CRAB-FARM X CHAIN OPS</p>
              <h1>阳澄湖大闸蟹 Web3 智能养殖系统</h1>
              <p>
                采用“链上众筹引擎 + 养殖状态遥测 + 回馈调度协议”三层架构，模拟下一代数字农业协作网络。
              </p>
              <div className="intro-metrics">
                <article>
                  <h3>1024+</h3>
                  <p>实时遥测信号</p>
                </article>
                <article>
                  <h3>99.97%</h3>
                  <p>链上可追溯率</p>
                </article>
                <article>
                  <h3>&lt;150ms</h3>
                  <p>状态同步延迟</p>
                </article>
              </div>
            </div>
            <div className="intro-side">
              <div className="radar-ring" />
              <div className="radar-ring ring-2" />
              <div className="radar-ring ring-3" />
              <div className="radar-core">CRAB OS</div>
              <div className="intro-logs">
                <p>Loading smart aquaculture kernel...</p>
                <p>Hydrating donor consensus model...</p>
                <p>Calibrating reward distribution matrix...</p>
              </div>
            </div>
          </div>
          <div className="intro-enter">
            <button className="btn-primary" onClick={handleEnterSite} disabled={!introReady}>
              {introReady ? "进入系统" : "系统自检中..."}
            </button>
          </div>
        </section>
      ) : null}
      <div className="fx-bg fx-bg-1" />
      <div className="fx-bg fx-bg-2" />
      <div className="fx-bg fx-bg-3" />
      <nav className="top-nav">
        <div className="brand">Hairy Crab Crowd</div>
        <div className="nav-links">
          <NavLink to="/" className={({ isActive }) => (isActive ? "is-active" : "")}>
            首页
          </NavLink>
          <NavLink to="/wallet" className={({ isActive }) => (isActive ? "is-active" : "")}>
            众筹面板
          </NavLink>
          <NavLink to="/ethers" className={({ isActive }) => (isActive ? "is-active" : "")}>
            网络测试
          </NavLink>
        </div>
      </nav>
      <main className="app-main">
        <div className="route-stage" key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/ethers" element={<EthersInit />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/ehters" element={<Navigate to="/ethers" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;

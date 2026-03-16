import React, { useEffect, useState } from "react";
import { ethers } from "ethers";

function EthersInit() {
  const [block, setBlock] = useState(null);
  const [error, setError] = useState("");
  const rpcUrl =
    process.env.REACT_APP_ETH_RPC_URL?.trim() ||
    "https://ethereum-rpc.publicnode.com";

  useEffect(() => {
    let cancelled = false;

    const fetchBlock = async () => {
      try {
        setError("");
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const latestBlock = await provider.getBlock("latest");

        if (!latestBlock) {
          throw new Error("Latest block is empty.");
        }
        if (!cancelled) {
          setBlock(latestBlock);
        }
      } catch (e) {
        if (cancelled) return;

        const message = e instanceof Error ? e.message : String(e);
        if (message.includes("401")) {
          setError(
            "RPC 认证失败(401)。请检查 REACT_APP_ETH_RPC_URL 中的 API Key 是否有效。"
          );
        } else {
          setError(`获取区块失败: ${message}`);
        }
      }
    };

    fetchBlock();
    return () => {
      cancelled = true;
    };
  }, [rpcUrl]);

  return (
    <div className="EthersInit">
      <h1>Latest Ethereum Block</h1>
      <p>RPC: {rpcUrl}</p>
      {error ? (
        <p>{error}</p>
      ) : block ? (
        <div>
          <p>Block Number: {block.number}</p>
          <p>Block Hash: {block.hash}</p>
        </div>
      ) : (
        <p>Loading block...</p>
      )}
    </div>
  );
}

export default EthersInit;

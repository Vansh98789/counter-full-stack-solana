import React, { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Connection, PublicKey, SystemProgram } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import idl from "./idl.json";

const programID = new PublicKey("H48tdDKa3ewNFcPTJS7Ekx4PWkyzy8kFNuv1qQPxQQBB");
const network = "https://api.devnet.solana.com";

const App = () => {
  const { publicKey, signTransaction, connected } = useWallet();
  const [counter, setCounter] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const getProvider = () => {
    if (!publicKey || !signTransaction) throw new Error("Wallet not connected");
    const connection = new Connection(network, "confirmed");
    return new anchor.AnchorProvider(
      connection,
      { publicKey, signTransaction, signAllTransactions: async (txs) => txs } as anchor.Wallet,
      { commitment: "confirmed" }
    );
  };

  const fetchCounter = async () => {
    if (!publicKey) return;
    try {
      const provider = getProvider();
      const program = new anchor.Program(idl as anchor.Idl, provider);
      
      const [counterPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("counter"), publicKey.toBuffer()],
        programID
      );

      console.log("Fetching counter at:", counterPda.toString());
      
      const account = await program.account.counter.fetch(counterPda);
      console.log("Account data:", account);
      setCounter((account as any).count.toNumber());
    } catch (error) {
      console.log("Counter not initialized yet:", error);
      setCounter(null);
    }
  };

  const initializeCounter = async () => {
    if (!publicKey) return alert("Connect wallet first!");
    
    setLoading(true);
    try {
      const provider = getProvider();
      const program = new anchor.Program(idl as anchor.Idl, provider);
      
      const [counterPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("counter"), publicKey.toBuffer()],
        programID
      );
      
      console.log("Counter PDA:", counterPda.toString());
      
      // Check if already initialized
      try {
        const existingAccount = await program.account.counter.fetch(counterPda);
        console.log("Already initialized:", existingAccount);
        alert("Counter already initialized!");
        setLoading(false);
        await fetchCounter();
        return;
      } catch (e) {
        console.log("Not initialized, proceeding...");
      }

      const tx = await program.methods
        .initialize()
        .accounts({
          counter: counterPda,
          user: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
      
      alert("Counter initialized successfully!");
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for confirmation
      await fetchCounter();
    } catch (error: any) {
     
      alert(`Failed to initialize: ${error.message || error.toString()}`);
    } finally {
      setLoading(false);
    }
  };

  const incrementCounter = async () => {
    if (!publicKey) return alert("Connect wallet first!");
    
    setLoading(true);
    try {
      console.log("Incrementing counter...");
      
      const provider = getProvider();
      const program = new anchor.Program(idl as anchor.Idl, provider);
      
      const [counterPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("counter"), publicKey.toBuffer()],
        programID
      );
      
      const tx = await program.methods
        .increment()
        .accounts({
          counter: counterPda,
          user: publicKey,
        })
        .rpc();
        
      console.log("Transaction signature:", tx);
      console.log("View on explorer:", `https://explorer.solana.com/tx/${tx}?cluster=devnet`);
      
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for confirmation
      await fetchCounter();
    } catch (error: any) {
      console.error("Full error:", error);
      console.error("Error logs:", error.logs);
      alert(`Failed to increment: ${error.message || error.toString()}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      fetchCounter();
    }
  }, [connected, publicKey]);

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1>Solana Counter DApp</h1>
      <WalletMultiButton />
      
      <div style={{ marginTop: "2rem" }}>
        <h2>Counter Value: {counter !== null ? counter : "Not initialized"}</h2>
        
        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
          <button 
            onClick={initializeCounter} 
            disabled={!connected || loading}
            style={{
              padding: "0.5rem 1rem",
              fontSize: "1rem",
              cursor: !connected || loading ? "not-allowed" : "pointer",
              opacity: !connected || loading ? 0.5 : 1
            }}
          >
            {loading ? "Processing..." : "Initialize Counter"}
          </button>
          
          <button 
            onClick={incrementCounter} 
            disabled={!connected || counter === null || loading}
            style={{
              padding: "0.5rem 1rem",
              fontSize: "1rem",
              cursor: !connected || counter === null || loading ? "not-allowed" : "pointer",
              opacity: !connected || counter === null || loading ? 0.5 : 1
            }}
          >
            {loading ? "Processing..." : "Increment (+1)"}
          </button>
        </div>
      </div>
      
      {connected && (
        <div style={{ marginTop: "2rem", fontSize: "0.9rem", color: "#666" }}>
          <p>Connected Wallet: {publicKey?.toString()}</p>
          <p>Program ID: {programID.toString()}</p>
        </div>
      )}
    </div>
  );
};

export default App;
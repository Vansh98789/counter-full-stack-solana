import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { MyCounterProgram } from "../target/types/my_counter_program";

describe("my-counter-program", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.myCounterProgram as Program<MyCounterProgram>;

  it("Is initialized!", async () => {
    const [counterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("counter"), provider.wallet.publicKey.toBuffer()],
      program.programId
    );

    // ✅ Initialize
    await program.methods
      .initialize()
      .accounts({
        counter: counterPda,
        user: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const counter = await program.account.counter.fetch(counterPda);
    console.log("Counter value after initialize:", counter.count.toNumber());

    if (counter.count.toNumber() !== 0)
      throw new Error("Counter not initialized to 0");
  });

  it("Increment counter", async () => {
    const [counterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("counter"), provider.wallet.publicKey.toBuffer()],
      program.programId
    );

    // ✅ Increment — DO NOT pass systemProgram here
    await program.methods
      .increment()
      .accounts({
        counter: counterPda,
        user: provider.wallet.publicKey,
      })
      .rpc();

    const account = await program.account.counter.fetch(counterPda);
    console.log("Counter value after increment:", account.count.toNumber());

    if (account.count.toNumber() !== 1)
      throw new Error("Counter did not increment correctly");
  });
});

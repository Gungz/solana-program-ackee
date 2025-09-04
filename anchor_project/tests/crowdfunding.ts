import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Crowdfunding } from "../target/types/crowdfunding";
import { expect } from "chai";
import { LAMPORTS_PER_SOL, Connection, PublicKey } from '@solana/web3.js'
import assert from 'assert'
import BN from 'bn.js'

describe("crowdfunding", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Crowdfunding as Program<Crowdfunding>;
  const creator = anchor.web3.Keypair.generate();
  const contributor = anchor.web3.Keypair.generate();

  before(async () => {
    // Airdrop SOL to test accounts
    await airdrop(program.provider.connection, creator.publicKey, 5 * LAMPORTS_PER_SOL);
    await airdrop(program.provider.connection, contributor.publicKey, 5 * LAMPORTS_PER_SOL);
  }); 

  async function airdrop(connection: Connection, address: PublicKey, amount: number = 1000 * LAMPORTS_PER_SOL) {
    await connection.confirmTransaction(await connection.requestAirdrop(address, amount), 'confirmed')
  }

  it("Creates a campaign", async () => {
    const title = "Test Campaign";
    const description = "A test crowdfunding campaign";
    const targetAmount = new anchor.BN(1000000000); // 1 SOL

    const [campaignPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    await program.methods
      .createCampaign(title, description, targetAmount)
      .accounts({
        campaign: campaignPda,
        creator: creator.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([creator])
      .rpc();

    const campaign = await program.account.campaign.fetch(campaignPda);
    expect(campaign.creator.toString()).to.equal(creator.publicKey.toString());
    expect(campaign.title).to.equal(title);
    expect(campaign.targetAmount.toString()).to.equal(targetAmount.toString());
    expect(campaign.currentAmount.toString()).to.equal("0");
    expect(campaign.isActive).to.be.true;
  });

  it("Contributes to a campaign", async () => {
    const title = "Test Campaign";
    const contributionAmount = new anchor.BN(500000000); // 0.5 SOL

    const [campaignPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    await program.methods
      .contribute(contributionAmount)
      .accounts({
        campaign: campaignPda,
        contributor: contributor.publicKey,
      })
      .signers([contributor])
      .rpc();

    const campaign = await program.account.campaign.fetch(campaignPda);
    expect(campaign.currentAmount.toString()).to.equal(contributionAmount.toString());
  });

  it("Withdraws from a successful campaign", async () => {
    const title = "Withdraw Test";
    const description = "Test withdrawal";
    const targetAmount = new anchor.BN(500000000); // 0.5 SOL

    const [campaignPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    // Create campaign
    await program.methods
      .createCampaign(title, description, targetAmount)
      .accounts({
        campaign: campaignPda,
        creator: creator.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([creator])
      .rpc();

    // Contribute to reach target
    await program.methods
      .contribute(targetAmount)
      .accounts({
        campaign: campaignPda,
        contributor: contributor.publicKey,
      })
      .signers([contributor])
      .rpc();

    // Withdraw
    await program.methods
      .withdraw()
      .accounts({
        campaign: campaignPda,
        creator: creator.publicKey,
      })
      .signers([creator])
      .rpc();

    const campaign = await program.account.campaign.fetch(campaignPda);
    expect(campaign.isActive).to.be.false;
  });

  it("Fails to contribute to inactive campaign", async () => {
    const title = "Inactive Test";
    const description = "Test inactive campaign";
    const targetAmount = new anchor.BN(1000000000);

    const [campaignPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    // Create and immediately make inactive by withdrawing
    await program.methods
      .createCampaign(title, description, targetAmount)
      .accounts({
        campaign: campaignPda,
        creator: creator.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([creator])
      .rpc();

    await program.methods
      .contribute(targetAmount)
      .accounts({
        campaign: campaignPda,
        contributor: contributor.publicKey,
      })
      .signers([contributor])
      .rpc();

    await program.methods
      .withdraw()
      .accounts({
        campaign: campaignPda,
        creator: creator.publicKey,
      })
      .signers([creator])
      .rpc();

    // Try to contribute to inactive campaign
    try {
      await program.methods
        .contribute(new anchor.BN(100000000))
        .accounts({
          campaign: campaignPda,
          contributor: contributor.publicKey,
        })
        .signers([contributor])
        .rpc();
      expect.fail("Should have failed");
    } catch (error) {
      //console.log("Error caught as expected:", error.error.errorMessage);
      expect(error.error.errorMessage).to.include("Campaign is not active");
    }
  });

  it("Fails to withdraw before target reached", async () => {
    const title = "Early Withdraw Test";
    const description = "Test early withdrawal";
    const targetAmount = new anchor.BN(2000000000); // 2 SOL

    const [campaignPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), creator.publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    await program.methods
      .createCampaign(title, description, targetAmount)
      .accounts({
        campaign: campaignPda,
        creator: creator.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([creator])
      .rpc();

    // Contribute less than target
    await program.methods
      .contribute(new anchor.BN(500000000))
      .accounts({
        campaign: campaignPda,
        contributor: contributor.publicKey,
      })
      .signers([contributor])
      .rpc();

    // Try to withdraw before target reached
    try {
      await program.methods
        .withdraw()
        .accounts({
          campaign: campaignPda,
          creator: creator.publicKey,
        })
        .signers([creator])
        .rpc();
      expect.fail("Should have failed");
    } catch (error) {
      expect(error.error.errorMessage).to.include("Target amount not reached");
    }
  });
});
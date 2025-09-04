import { createSolanaRpc, getBase58Decoder, getBase64Codec, getProgramDerivedAddress, signAndSendTransactionMessageWithSigners } from '@solana/kit'
import { getContributeInstruction, getWithdrawInstruction, CROWDFUNDING_PROGRAM_ADDRESS, CAMPAIGN_DISCRIMINATOR, getCreateCampaignInstruction, getCampaignDecoder, getCampaignCodec } from './generated'
import { type Campaign } from './generated'
import type { Address, Instruction, TransactionSigner } from '@solana/kit'
import { createTransaction, SolanaClient } from 'gill'
import { connect } from "solana-kite";

export class CrowdfundingClient {
  private rpc: ReturnType<typeof createSolanaRpc>
  private connection: ReturnType<typeof connect>
  
  constructor(rpcUrl: string, cluster: 'mainnet' | 'devnet' | 'testnet' = 'devnet') {
    this.rpc = createSolanaRpc(rpcUrl)
    this.connection = connect( cluster )
  }

  async createCampaign(
    creator: TransactionSigner,
    title: string,
    description: string,
    targetAmount: bigint,
    client: SolanaClient
  ) {
    console.log('Bump PDA and derive address for campaign...')
    const campaignPDAAndBump = await this.connection.getPDAAndBump(CROWDFUNDING_PROGRAM_ADDRESS, ["campaign", creator.address, title])
    const campaign = campaignPDAAndBump.pda
    console.log('Create instruction')
    const instruction = getCreateCampaignInstruction(
      {
        creator,
        title,
        description,
        targetAmount,
        campaign
      }
    )
    console.log('Process transaction')
    await processTransaction(creator, client, [instruction])
  }

  async contribute(
    campaign: Address,
    contributor: TransactionSigner,
    amount: bigint,
    client: SolanaClient
  ) {
    const instruction = getContributeInstruction({
      campaign,
      contributor,
      amount
    })
    await processTransaction(contributor, client, [instruction])
  }

  async withdraw(
    campaign: Address,
    creator: TransactionSigner,
    client: SolanaClient
  ) {
    const instruction = getWithdrawInstruction({
      campaign,
      creator
    })
    await processTransaction(creator, client, [instruction])
  }

  async getCampaignPDA(creator: Address, title: string): Promise<Address> {
    const [pda] = await getProgramDerivedAddress({
      programAddress: CROWDFUNDING_PROGRAM_ADDRESS,
      seeds: [
        new TextEncoder().encode('campaign'),
        new TextEncoder().encode(creator),
        new TextEncoder().encode(title)
      ]
    })
    return pda
  }

  async getAllCampaigns() {
    const getCampaigns = this.connection.getAccountsFactory(
      CROWDFUNDING_PROGRAM_ADDRESS,
      CAMPAIGN_DISCRIMINATOR,
      getCampaignDecoder(),
    );
    
    return await getCampaigns()
  }

  async getCampaign(client: SolanaClient, address: string): Promise<Campaign | null> {
    const campaign = await client.rpc.getAccountInfo(address as Address, { encoding: 'base64' }).send()
    const bytes = getBase64Codec().encode(campaign.value?.data[0] ?? '')

    return getCampaignCodec().decode(bytes)
  }
}

export async function processTransaction(
  signer: TransactionSigner,
  client: SolanaClient,
  instructions: Instruction[]
) {
  const { value: latestBlockhash } = await client.rpc.getLatestBlockhash().send()

  console.log('Creating transaction...')
  const transaction = createTransaction({
    feePayer: signer,
    version: 'legacy',
    latestBlockhash,
    instructions: instructions,
  })

  const signature = await signAndSendTransactionMessageWithSigners(transaction)
  const decoder = getBase58Decoder()
  const sig58 = decoder.decode(signature)
  console.log(sig58)
}
import { useEffect, useState } from 'react'
import { useWalletUi } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useCrowdfunding } from '@/hooks/use-crowdfunding'
import { useWalletUiSigner } from '../solana/use-wallet-ui-signer'
import { Address } from 'gill'

interface Campaign {
  creator: string
  title: string
  description: string
  targetAmount: bigint
  currentAmount: bigint
  isActive: boolean
}

interface ContributeFormProps {
  campaignAddress: string
}

export function ContributeForm({ campaignAddress }: ContributeFormProps) {
  const publicKey = useWalletUi().account?.address
  const walletClient = useWalletUi().client
  const signer = useWalletUiSigner()
  const router = useRouter()
  const { client } = useCrowdfunding()
  const [loading, setLoading] = useState(false)
  const [amount, setAmount] = useState('')
  const [campaign, setCampaign] = useState<Campaign | null>(null)

  useEffect(() => {
      const fetchCampaign = async () => {
        try {
          const campaign = await client.getCampaign(walletClient, campaignAddress)
          //console.log(campaign)
          //const foundCampaign = campaigns.find(c => c.address === campaignAddress)
          setCampaign(campaign || null)
        } catch (error) {
          console.error('Error fetching campaign:', error)
        } finally {
          setLoading(false)
        }
      }
      fetchCampaign()
    }, [campaignAddress, client, walletClient])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!publicKey || !amount) return

    setLoading(true)
    try {
      const targetAmount = BigInt(Math.floor(parseFloat(amount) * 1e9)) // Convert SOL to lamports
      await client.contribute(campaignAddress as Address, signer, targetAmount, walletClient)
      console.log('Contributing:', amount, 'SOL to campaign:', campaignAddress)
      router.push(`/campaigns/${campaignAddress}?contributed=true`)
      router.refresh();
    } catch (error) {
      console.error('Error contributing:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!publicKey) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Please connect your wallet to contribute</p>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Campaign not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Contribute to Campaign</h1>
        <h2 className="text-xl text-gray-600">{campaign.title}</h2>
        <div className="text-gray-600">{campaign.description}</div>
      </div>

      <div className="border rounded-lg p-6 bg-gray-50">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Current Amount:</span>
            <p className="font-semibold">{Number(campaign.currentAmount) / 1e9} SOL</p>
          </div>
          <div>
            <span className="text-gray-600">Target Amount:</span>
            <p className="font-semibold">{Number(campaign.targetAmount) / 1e9} SOL</p>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="amount">Contribution Amount (SOL)</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading || !campaign.isActive} className="flex-1">
            {loading ? 'Contributing...' : `Contribute ${amount || '0'} SOL`}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>

        {!campaign.isActive && (
          <p className="text-red-600 text-sm">This campaign is no longer active</p>
        )}
      </form>
    </div>
  )
}
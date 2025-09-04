import { useEffect, useState } from 'react'
import { useWalletUi } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useCrowdfunding } from '@/hooks/use-crowdfunding'
import { Address } from 'gill'
import { useWalletUiSigner } from '../solana/use-wallet-ui-signer'

interface Campaign {
  creator: string
  title: string
  description: string
  targetAmount: bigint
  currentAmount: bigint
  isActive: boolean
}

interface WithdrawFormProps {
  campaignAddress: string
}

export function WithdrawForm({ campaignAddress }: WithdrawFormProps) {
  const publicKey = useWalletUi().account?.address
  const walletClient = useWalletUi().client
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const { client } = useCrowdfunding()
  const signer = useWalletUiSigner()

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

  const handleWithdraw = async () => {
    if (!publicKey || !campaign) return

    setLoading(true)
    try {
      await client.withdraw(campaignAddress as Address, signer, walletClient)
      console.log('Withdrawing from campaign:', campaignAddress)
      router.push(`/campaigns/${campaignAddress}?withdrawn=true`)
      router.refresh();
    } catch (error) {
      console.error('Error withdrawing:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!publicKey) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Please connect your wallet to withdraw</p>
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

  const isOwner = campaign.creator === publicKey.toString()

  if (!isOwner) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">You are not the owner of this campaign</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Withdraw Funds</h1>
        <h2 className="text-xl text-gray-600">{campaign.title}</h2>
        <div className="text-gray-600">{campaign.description}</div>
      </div>

      <div className="border rounded-lg p-6 bg-gray-50 space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Available to Withdraw:</span>
            <p className="font-semibold text-2xl">{Number(campaign.currentAmount) / 1e9} SOL</p>
          </div>
          <div>
            <span className="text-gray-600">Campaign Goal:</span>
            <p className="font-semibold text-xl">{Number(campaign.targetAmount) / 1e9} SOL</p>
          </div>
        </div>
      </div>

      {campaign.currentAmount > 0n ? (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">
              <strong>Warning:</strong> Withdrawing funds will transfer all contributed SOL to your wallet. 
              This action cannot be undone.
            </p>
          </div>

          <div className="flex gap-4">
            <Button 
              onClick={handleWithdraw} 
              disabled={loading}
              className="flex-1"
              variant="destructive"
            >
              {loading ? 'Withdrawing...' : `Withdraw ${Number(campaign.currentAmount) / 1e9} SOL`}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500">No funds available to withdraw</p>
          <Button variant="outline" onClick={() => router.back()} className="mt-4">
            Go Back
          </Button>
        </div>
      )}
    </div>
  )
}
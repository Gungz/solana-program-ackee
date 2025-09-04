import { useState, useEffect } from 'react'
import { useWalletUi } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'
import { useCrowdfunding } from '@/hooks/use-crowdfunding'
import Link from 'next/link'

interface Campaign {
  creator: string
  title: string
  description: string
  targetAmount: bigint
  currentAmount: bigint
  isActive: boolean
}

interface CampaignDetailProps {
  campaignAddress: string
}

export function CampaignDetail({ campaignAddress }: CampaignDetailProps) {
  const publicKey = useWalletUi().account?.address
  const walletClient = useWalletUi().client
  const { client } = useCrowdfunding()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCampaign = async () => {
      const sleep = (ms: number | undefined) => new Promise(r => setTimeout(r, ms))
      await sleep(1000) // Simulate loading delay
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

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading campaign...</p>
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

  const isOwner = publicKey && campaign.creator === publicKey.toString()
  const progressPercentage = Math.min(100, Number(campaign.currentAmount) / Number(campaign.targetAmount) * 100)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold mb-2">{campaign.title}</h1>
          <p className="text-gray-600">Created by: {campaign.creator}</p>
        </div>
        <div className="flex gap-2">
          {campaign.isActive && (<Link href={`/campaigns/${campaignAddress}/contribute`}>
              <Button>Contribute</Button>
            </Link>
          )}
          {isOwner && campaign.currentAmount >= campaign.targetAmount && campaign.isActive && (
            <Link href={`/campaigns/${campaignAddress}/withdraw`}>
              <Button variant="outline">Withdraw</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{campaign.description}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border rounded-lg p-6 space-y-4">
            <h3 className="text-xl font-semibold">Campaign Progress</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Raised</span>
                <span className="font-semibold">{Number(campaign.currentAmount) / 1e9} SOL</span>
              </div>
              <div className="flex justify-between">
                <span>Goal</span>
                <span>{Number(campaign.targetAmount) / 1e9} SOL</span>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-blue-600 h-4 rounded-full transition-all duration-300" 
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            <div className="text-center">
              <span className="text-2xl font-bold">{progressPercentage.toFixed(1)}%</span>
              <p className="text-sm text-gray-600">of goal reached</p>
            </div>

            <div className="pt-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Status</span>
                <span className={campaign.isActive ? 'text-green-600' : 'text-red-600'}>
                  {campaign.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
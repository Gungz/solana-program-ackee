import { useState, useEffect } from 'react'
import { useWalletUi } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCrowdfunding } from '@/hooks/use-crowdfunding'
import Link from 'next/link'

export function CampaignList() {
  const publicKey = useWalletUi().account?.address;
  const walletClient = useWalletUi().client
  const { client } = useCrowdfunding()
  const [campaigns, setCampaigns] = useState<Array<any>>([])
  const [loading, setLoading] = useState(true)
  const [showMyOnly, setShowMyOnly] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchCampaigns = async () => {
      const sleep = (ms: number | undefined) => new Promise(r => setTimeout(r, ms))
      await sleep(1000) // Simulate loading delay
      try {
        const fetchedCampaigns = await client.getAllCampaigns()
        setCampaigns(fetchedCampaigns)
      } catch (error) {
        console.error('Error fetching campaigns:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCampaigns()
  }, [client, walletClient])

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.data.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.data.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesOwner = !showMyOnly || (publicKey && campaign.data.creator === publicKey.toString())
    return matchesSearch && matchesOwner
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Campaigns</h1>
        {publicKey && (<Link href="/campaigns/create?new=true">
            <Button>Create Campaign</Button>
          </Link>
        )}
      </div>

      <div className="flex gap-4 items-center">
        <Input
          placeholder="Search campaigns..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Button
          variant={showMyOnly ? "default" : "outline"}
          onClick={() => setShowMyOnly(!showMyOnly)}
        >
          My Campaigns
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCampaigns.map((campaign) => (
          <div key={campaign.address} className="border rounded-lg p-6 space-y-4">
            <h3 className="text-xl font-semibold">{campaign.data.title}</h3>
            <p className="text-gray-600 line-clamp-3">{campaign.data.description}</p>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{Number(campaign.data.currentAmount) / 1e9} / {Number(campaign.data.targetAmount) / 1e9} SOL</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, Number(campaign.data.currentAmount) / Number(campaign.data.targetAmount) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Link href={`/campaigns/${campaign.address}`} className="flex-1">
                <Button variant="outline" className="w-full">View Details</Button>
              </Link>
              {campaign.data.isActive && (<Link href={`/campaigns/${campaign.address}/contribute`}>
                  <Button className="flex-1">Contribute</Button>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading campaigns...</p>
        </div>
      )}

      {!loading && filteredCampaigns.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No campaigns found</p>
        </div>
      )}
    </div>
  )
}
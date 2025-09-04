import { useState } from 'react'
import { useWalletUi } from '@wallet-ui/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCrowdfunding } from '@/hooks/use-crowdfunding'
import { useWalletUiSigner } from '../solana/use-wallet-ui-signer'
import { useRouter } from 'next/navigation'

export function CreateCampaign() {
  const publicKey = useWalletUi().account?.address
  const walletClient = useWalletUi().client
  const signer = useWalletUiSigner()
  const { client } = useCrowdfunding()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!publicKey) return

    setLoading(true)
    try {
      const targetAmount = BigInt(Math.floor(parseFloat(formData.targetAmount) * 1e9)) // Convert SOL to lamports
      console.log('create campaign...')
      await client.createCampaign(
        signer,
        formData.title,
        formData.description,
        targetAmount,
        walletClient
      )
      //console.log('Campaign creation  instruction:', instruction)
      //redirect('/campaigns')
      router.push('/campaigns?new=true')
      router.refresh();
    } catch (error) {
      console.error('Error creating campaign:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!publicKey) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Please connect your wallet to create a campaign</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Create Campaign</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Campaign Title</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Enter campaign title"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe your campaign"
            className="w-full min-h-32 px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="targetAmount">Target Amount (SOL)</Label>
          <Input
            id="targetAmount"
            type="number"
            step="0.01"
            min="0"
            value={formData.targetAmount}
            onChange={(e) => setFormData(prev => ({ ...prev, targetAmount: e.target.value }))}
            placeholder="0.00"
            required
          />
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? 'Creating...' : 'Create Campaign'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
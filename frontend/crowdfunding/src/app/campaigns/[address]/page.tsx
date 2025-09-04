'use client'
import { CampaignDetail } from '@/components/crowdfunding/campaign-detail'

interface CampaignDetailPageProps {
  params: Promise<{ address: string }>
}

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const { address } = await params
  return <CampaignDetail campaignAddress={address} />
}
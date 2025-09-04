'use client'

import { CreateCampaign } from '@/components/crowdfunding/create-campaign'


export default async function CreateCampaignPage({searchParams,}: {searchParams: Promise<{searchParams: {new?: string}}>}) {
  const search = await searchParams
  console.log('searchParams: ', search)
  return <CreateCampaign />
}
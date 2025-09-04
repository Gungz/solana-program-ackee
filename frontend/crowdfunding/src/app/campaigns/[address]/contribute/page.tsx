'use client'
import { ContributeForm } from '@/components/crowdfunding/contribute-form'

interface ContributePageProps {
  params: Promise<{ address: string }>
}

export default async function ContributePage({ params }: ContributePageProps) {
  const { address } = await params
  return <ContributeForm campaignAddress={address} />
}
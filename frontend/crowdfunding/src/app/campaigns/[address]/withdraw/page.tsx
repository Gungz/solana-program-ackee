'use client'
import { WithdrawForm } from '@/components/crowdfunding/withdraw-form'

interface WithdrawPageProps {
  params: Promise<{ address: string }>
}

export default async function WithdrawPage({ params }: WithdrawPageProps) {
  const { address } = await params
  return <WithdrawForm campaignAddress={address} />
}
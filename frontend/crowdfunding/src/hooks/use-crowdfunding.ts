'use client'

import { useMemo } from 'react'
import { useWalletUi } from '@wallet-ui/react'
import { CrowdfundingClient } from '@/lib/crowdfunding-client'

export function useCrowdfunding() {
  const { cluster } = useWalletUi()
  
  const client = useMemo(() => {
    //console.log('Creating CrowdfundingClient with cluster URL:', cluster.urlOrMoniker)
    return new CrowdfundingClient(cluster.urlOrMoniker)
  }, [cluster])

  return { client }
}
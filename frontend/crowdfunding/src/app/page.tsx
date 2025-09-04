import { DashboardFeature } from '@/components/dashboard/dashboard-feature'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="space-y-8">
      <DashboardFeature />
      <div className="text-center">
        <Link href="/campaigns">
          <Button size="lg">View Campaigns</Button>
        </Link>
      </div>
    </div>
  )
}

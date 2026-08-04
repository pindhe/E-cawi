import { useQuery } from '@tanstack/react-query'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { getDonationHistory } from '../../services/donationService'
import { formatCurrency, formatDate } from '../../lib/utils'

export default function DonationHistoryPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['donation-history'],
    queryFn: () => getDonationHistory(1),
  })

  if (isLoading) return <div className="animate-pulse h-40 bg-gray-200 dark:bg-gray-700 rounded-xl" />

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Donation History</h1>
      <div className="space-y-4">
        {data?.results?.map(d => (
          <Card key={d.id} className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">{d.campaign.title}</h3>
              <p className="text-sm text-gray-500">{formatDate(d.created_at)}{d.receipt_number ? ` · ${d.receipt_number}` : ''}</p>
            </div>
            <div className="text-right">
              <div className="font-bold text-primary">{formatCurrency(d.amount)}</div>
              <Badge variant={d.status === 'completed' ? 'success' : 'default'}>{d.status}</Badge>
              <div className="text-xs text-gray-500 capitalize mt-1">{d.payment_method}</div>
            </div>
          </Card>
        ))}
        {!data?.results?.length && <p className="text-gray-500 text-center py-8">No donations yet</p>}
      </div>
    </div>
  )
}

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
          <Card key={d.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{d.campaign.title}</h3>
              <p className="text-xs text-gray-500 sm:text-sm">{formatDate(d.created_at)}{d.receipt_number ? ` · ${d.receipt_number}` : ''}</p>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-2.5 sm:block sm:border-none sm:pt-0 sm:text-right dark:border-gray-800">
              <div className="font-bold text-primary">{formatCurrency(d.amount)}</div>
              <div className="flex items-center gap-2 sm:mt-1 sm:flex-col sm:items-end sm:gap-1">
                <Badge variant={d.status === 'completed' ? 'success' : 'default'}>{d.status}</Badge>
                <div className="text-xs text-gray-500 capitalize">{d.payment_method}</div>
              </div>
            </div>
          </Card>
        ))}
        {!data?.results?.length && <p className="text-gray-500 text-center py-8">No donations yet</p>}
      </div>
    </div>
  )
}

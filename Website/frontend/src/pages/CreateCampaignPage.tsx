import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import SEOHead from '../components/layout/SEOHead'
import CreateCampaignForm from '../components/campaigns/CreateCampaignForm'
import { useAuth } from '../contexts/AuthContext'

export default function CreateCampaignPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAdminCreate = location.pathname.startsWith('/admin/campaigns/create')
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate('/login')
  }, [isAuthenticated, isLoading, navigate])

  if (isLoading || !isAuthenticated) return null

  return (
    <>
      {!isAdminCreate && <SEOHead title="Create Campaign" />}
      <div className={isAdminCreate ? 'max-w-4xl mx-auto' : 'max-w-4xl mx-auto px-4 py-8'}>
        {!isAdminCreate && (
          <>
            <h1 className="text-3xl font-bold mb-2">Create a Campaign</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start raising funds for your cause. After you submit, an admin will review and approve your campaign before it goes live.
            </p>
          </>
        )}
        {isAdminCreate && (
          <>
            <h1 className="text-2xl font-bold mb-2">Create Campaign</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Submit a new campaign to the review queue.</p>
          </>
        )}
        <CreateCampaignForm
          adminMode={isAdminCreate}
          onSuccess={() => navigate(isAdminCreate ? '/admin/campaigns' : '/my-campaigns')}
        />
      </div>
    </>
  )
}

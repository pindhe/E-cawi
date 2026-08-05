import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  UserPlusIcon, ArrowRightOnRectangleIcon, MegaphoneIcon, HeartIcon,
} from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function GuestDashboardPage() {
  const { t } = useTranslation()

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card padding="lg" className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <HeartIcon className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Welcome to Caawi</h1>
        <p className="text-gray-500 mb-8">
          Sign in to manage your campaigns, track donations, and update your profile.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/login">
            <Button size="lg" className="w-full sm:w-auto gap-2">
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              {t('nav.login')}
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2">
              <UserPlusIcon className="h-5 w-5" />
              {t('nav.register')}
            </Button>
          </Link>
        </div>
        <Link
          to="/search"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <MegaphoneIcon className="h-4 w-4" />
          Browse campaigns without an account
        </Link>
      </Card>
    </div>
  )
}

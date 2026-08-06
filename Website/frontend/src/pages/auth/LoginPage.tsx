import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import AuthLayout from '@/components/layout/AuthLayout'
import AuthDivider from '@/components/auth/AuthDivider'
import GoogleLoginButton from '@/components/auth/GoogleLoginButton'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useAuth } from '@/contexts/AuthContext'
import { getPostLoginPath } from '@/lib/authUtils'
import type { LoginCredentials } from '@/types'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type FormData = LoginCredentials

export default function LoginPage() {
  const { t } = useTranslation()
  const { login, isAuthenticated, user, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      navigate(getPostLoginPath(user, from), { replace: true })
    }
  }, [isLoading, isAuthenticated, user, navigate, from])

  const onSubmit = async (data: FormData) => {
    try {
      const loggedInUser = await login(data)
      toast.success('Welcome back!')
      navigate(getPostLoginPath(loggedInUser, from), { replace: true })
    } catch (err: unknown) {
      const res = (err as { response?: { data?: { detail?: string }; status?: number } })?.response
      if (res?.status === 429) {
        toast.error('Too many login attempts. Please wait a minute and try again.')
      } else {
        toast.error(res?.data?.detail || 'Invalid email or password')
      }
    }
  }

  return (
    <>
      <SEOHead title="Login" />
      <AuthLayout title={t('auth.login')} subtitle="Sign in to manage your campaigns and donations" variant="login">
        <GoogleLoginButton />

        <AuthDivider />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="min-h-12"
            {...register('email')}
            error={errors.email?.message}
          />
          <div className="space-y-1.5">
            <Input
              label={t('auth.password')}
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="min-h-12"
              {...register('password')}
              error={errors.password?.message}
            />
            <div className="flex justify-end pt-0.5">
              <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline sm:text-sm">
                {t('auth.forgotPassword')}
              </Link>
            </div>
          </div>
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isSubmitting}
            className="mt-1 min-h-12 rounded-[14px] text-base font-semibold shadow-lg shadow-primary/25"
          >
            {t('auth.login')}
          </Button>
        </form>
      </AuthLayout>
    </>
  )
}

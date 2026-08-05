import { Link, useNavigate } from 'react-router-dom'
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
import { getRoleDashboardPath } from '@/lib/authUtils'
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
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      navigate(getRoleDashboardPath(user), { replace: true })
    }
  }, [isLoading, isAuthenticated, user, navigate])

  const onSubmit = async (data: FormData) => {
    try {
      const loggedInUser = await login(data)
      toast.success('Welcome back!')
      navigate(getRoleDashboardPath(loggedInUser), { replace: true })
    } catch {
      toast.error('Invalid email or password')
    }
  }

  return (
    <>
      <SEOHead title="Login" />
      <AuthLayout title={t('auth.login')} subtitle="Sign in to manage your campaigns and donations" variant="login">
        <GoogleLoginButton />

        <AuthDivider />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input label={t('auth.email')} type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <Input label={t('auth.password')} type="password" placeholder="••••••••" {...register('password')} error={errors.password?.message} />
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-primary hover:underline">{t('auth.forgotPassword')}</Link>
          </div>
          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>{t('auth.login')}</Button>
        </form>
      </AuthLayout>
    </>
  )
}

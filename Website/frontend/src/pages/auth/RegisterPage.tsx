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
import { getPostLoginPath } from '@/lib/authUtils'
import { getErrorMessage } from '@/lib/api'
import type { RegisterData } from '@/types'

const schema = z.object({
  email: z.string().email('Invalid email'),
  first_name: z.string().min(1, 'First name required'),
  last_name: z.string().min(1, 'Last name required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  password_confirm: z.string(),
}).refine(d => d.password === d.password_confirm, { message: 'Passwords do not match', path: ['password_confirm'] })

type FormData = RegisterData

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register: signup, isAuthenticated, user, isLoading } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      navigate(getPostLoginPath(user), { replace: true })
    }
  }, [isLoading, isAuthenticated, user, navigate])

  const onSubmit = async (data: FormData) => {
    try {
      const newUser = await signup(data)
      toast.success('Account created!')
      navigate(getPostLoginPath(newUser), { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err) || 'Registration failed')
    }
  }

  return (
    <>
      <SEOHead title="Register" />
      <AuthLayout title={t('auth.register')} subtitle="Join ilacaawi and start making a difference" variant="register">
        <GoogleLoginButton />

        <AuthDivider />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t('auth.firstName')}
              autoComplete="given-name"
              placeholder="Ahmed"
              className="min-h-12"
              {...register('first_name')}
              error={errors.first_name?.message}
            />
            <Input
              label={t('auth.lastName')}
              autoComplete="family-name"
              placeholder="Hassan"
              className="min-h-12"
              {...register('last_name')}
              error={errors.last_name?.message}
            />
          </div>
          <Input
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="min-h-12"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label={t('auth.password')}
            type="password"
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            className="min-h-12"
            {...register('password')}
            error={errors.password?.message}
          />
          <Input
            label={t('auth.confirmPassword')}
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            className="min-h-12"
            {...register('password_confirm')}
            error={errors.password_confirm?.message}
          />

          <p className="text-[11px] leading-relaxed text-gray-500 sm:text-xs">
            By creating an account, you agree to our{' '}
            <Link to="/terms" className="font-medium text-primary hover:underline">Terms</Link>
            {' '}and{' '}
            <Link to="/privacy" className="font-medium text-primary hover:underline">Privacy Policy</Link>.
          </p>

          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isSubmitting}
            className="min-h-12 rounded-[14px] text-base font-semibold shadow-lg shadow-primary/25"
          >
            {t('auth.register')}
          </Button>
        </form>
      </AuthLayout>
    </>
  )
}

import { useNavigate } from 'react-router-dom'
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
          <div className="grid grid-cols-2 gap-4">
            <Input label={t('auth.firstName')} placeholder="Ahmed" {...register('first_name')} error={errors.first_name?.message} />
            <Input label={t('auth.lastName')} placeholder="Hassan" {...register('last_name')} error={errors.last_name?.message} />
          </div>
          <Input label={t('auth.email')} type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <Input label={t('auth.password')} type="password" placeholder="••••••••" {...register('password')} error={errors.password?.message} />
          <Input label={t('auth.confirmPassword')} type="password" placeholder="••••••••" {...register('password_confirm')} error={errors.password_confirm?.message} />
          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting} className="mt-2">{t('auth.register')}</Button>
        </form>
      </AuthLayout>
    </>
  )
}

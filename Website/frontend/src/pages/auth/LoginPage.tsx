import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import AuthLayout from '@/components/layout/AuthLayout'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useAuth } from '@/contexts/AuthContext'
import type { LoginCredentials } from '@/types'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type FormData = LoginCredentials

export default function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      await login(data)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch {
      toast.error('Invalid email or password')
    }
  }

  return (
    <>
      <SEOHead title="Login" />
      <AuthLayout title={t('auth.login')} subtitle="Sign in to manage your campaigns and donations">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input label={t('auth.email')} type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <Input label={t('auth.password')} type="password" placeholder="••••••••" {...register('password')} error={errors.password?.message} />
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-primary hover:underline">{t('auth.forgotPassword')}</Link>
          </div>
          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>{t('auth.login')}</Button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-gray-800" /></div>
          <div className="relative flex justify-center text-sm"><span className="px-3 bg-white dark:bg-gray-950 text-gray-500">or</span></div>
        </div>

        <Button variant="outline" fullWidth size="lg" type="button">
          {t('auth.googleLogin')}
        </Button>

        <p className="text-center mt-8 text-sm text-gray-500">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">{t('auth.register')}</Link>
        </p>
      </AuthLayout>
    </>
  )
}

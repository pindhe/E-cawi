import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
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
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6">{t('auth.login')}</h1>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label={t('auth.email')} type="email" {...register('email')} error={errors.email?.message} />
            <Input label={t('auth.password')} type="password" {...register('password')} error={errors.password?.message} />
            <div className="text-right">
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">{t('auth.forgotPassword')}</Link>
            </div>
            <Button type="submit" fullWidth isLoading={isSubmitting}>{t('auth.login')}</Button>
          </form>
          <p className="text-center mt-6 text-sm text-gray-500">
            {t('auth.noAccount')} <Link to="/register" className="text-primary hover:underline">{t('auth.register')}</Link>
          </p>
        </Card>
      </div>
    </>
  )
}

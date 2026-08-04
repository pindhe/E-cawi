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
import type { RegisterData } from '@/types'

const schema = z.object({
  email: z.string().email('Invalid email'),
  first_name: z.string().min(1, 'First name required'),
  last_name: z.string().min(1, 'Last name required'),
  password: z.string().min(6, 'Minimum 6 characters'),
  password_confirm: z.string(),
}).refine(d => d.password === d.password_confirm, { message: 'Passwords do not match', path: ['password_confirm'] })

type FormData = RegisterData

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register: signup } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      await signup(data)
      toast.success('Account created!')
      navigate('/dashboard')
    } catch {
      toast.error('Registration failed')
    }
  }

  return (
    <>
      <SEOHead title="Register" />
      <AuthLayout title={t('auth.register')} subtitle="Join Caawi and start making a difference">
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

        <p className="text-center mt-8 text-sm text-gray-500">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">{t('auth.login')}</Link>
        </p>
      </AuthLayout>
    </>
  )
}

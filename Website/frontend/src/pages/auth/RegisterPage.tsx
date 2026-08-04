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
import type { RegisterData } from '@/types'

const schema = z.object({
  email: z.string().email(),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  password: z.string().min(6),
  password_confirm: z.string(),
}).refine(d => d.password === d.password_confirm, { message: 'Passwords do not match', path: ['password_confirm'] })

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register: signup } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: RegisterData) => {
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
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6">{t('auth.register')}</h1>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label={t('auth.firstName')} {...register('first_name')} error={errors.first_name?.message} />
              <Input label={t('auth.lastName')} {...register('last_name')} error={errors.last_name?.message} />
            </div>
            <Input label={t('auth.email')} type="email" {...register('email')} error={errors.email?.message} />
            <Input label={t('auth.password')} type="password" {...register('password')} error={errors.password?.message} />
            <Input label={t('auth.confirmPassword')} type="password" {...register('password_confirm')} error={errors.password_confirm?.message} />
            <Button type="submit" fullWidth isLoading={isSubmitting}>{t('auth.register')}</Button>
          </form>
          <p className="text-center mt-6 text-sm text-gray-500">{t('auth.hasAccount')} <Link to="/login" className="text-primary hover:underline">{t('auth.login')}</Link></p>
        </Card>
      </div>
    </>
  )
}

import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { resetPassword } from '@/services/authService'

const schema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  password_confirm: z.string(),
}).refine(d => d.password === d.password_confirm, { message: 'Passwords do not match', path: ['password_confirm'] })

type FormData = z.infer<typeof schema>

export default function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const tokenFromUrl = searchParams.get('token') ?? ''

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { token: tokenFromUrl },
  })

  const onSubmit = async (data: FormData) => {
    try {
      await resetPassword(data.token, data.password, data.password_confirm)
      toast.success('Password reset successful')
      navigate('/login')
    } catch {
      toast.error('Invalid or expired token')
    }
  }

  return (
    <>
      <SEOHead title={t('auth.resetPassword')} />
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6">{t('auth.resetPassword')}</h1>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Reset Token" {...register('token')} error={errors.token?.message} />
            <Input label="New Password" type="password" {...register('password')} error={errors.password?.message} />
            <Input label={t('auth.confirmPassword')} type="password" {...register('password_confirm')} error={errors.password_confirm?.message} />
            <Button type="submit" fullWidth isLoading={isSubmitting}>{t('auth.resetPassword')}</Button>
          </form>
          <p className="text-center mt-4 text-sm">
            <Link to="/login" className="text-primary hover:underline">Back to login</Link>
          </p>
        </Card>
      </div>
    </>
  )
}

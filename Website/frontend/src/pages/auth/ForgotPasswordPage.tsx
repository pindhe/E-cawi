import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { forgotPassword } from '@/services/authService'

const schema = z.object({ email: z.string().email('Invalid email') })

type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      await forgotPassword(data.email)
      toast.success('Password reset link sent to your email')
    } catch {
      toast.error('Failed to send reset link')
    }
  }

  return (
    <>
      <SEOHead title="Forgot Password" />
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-2">{t('auth.forgotPassword')}</h1>
          <p className="text-gray-500 text-center mb-6 text-sm">Enter your email to receive a password reset link</p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label={t('auth.email')} type="email" {...register('email')} error={errors.email?.message} />
            <Button type="submit" fullWidth isLoading={isSubmitting}>Send Reset Link</Button>
          </form>
          <p className="text-center mt-4 text-sm">
            <Link to="/reset-password" className="text-primary hover:underline">Have a reset token? Reset password</Link>
          </p>
        </Card>
      </div>
    </>
  )
}

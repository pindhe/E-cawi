import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import {
  UserCircleIcon,
  BellAlertIcon,
  ShieldCheckIcon,
  DevicePhoneMobileIcon,
  EnvelopeIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Toggle from '@/components/ui/Toggle'
import Badge from '@/components/ui/Badge'
import { useAuth } from '@/contexts/AuthContext'
import { updateProfile, changePassword } from '@/services/authService'
import { getErrorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'

const profileSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  bio: z.string().optional(),
  city: z.string().optional(),
  zaad_number: z.string().optional(),
  edahab_number: z.string().optional(),
  bank_account: z.string().optional(),
})

const passwordSchema = z.object({
  old_password: z.string().min(6, 'Enter your current password'),
  new_password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

type ProfileForm = z.infer<typeof profileSchema>
type PasswordForm = z.infer<typeof passwordSchema>

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof UserCircleIcon
  title: string
  subtitle?: string
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [smsEnabled, setSmsEnabled] = useState(true)
  const [emailEnabled, setEmailEnabled] = useState(true)
  const [savingSms, setSavingSms] = useState(false)
  const [savingEmail, setSavingEmail] = useState(false)

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
      city: user?.city ?? '',
      zaad_number: user?.zaad_number ?? '',
      edahab_number: user?.edahab_number ?? '',
      bank_account: user?.bank_account ?? '',
    },
  })

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  })

  useEffect(() => {
    if (user) {
      profileForm.reset({
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone ?? '',
        bio: user.bio ?? '',
        city: user.city ?? '',
        zaad_number: user.zaad_number ?? '',
        edahab_number: user.edahab_number ?? '',
        bank_account: user.bank_account ?? '',
      })
      setSmsEnabled(user.sms_notifications ?? true)
      setEmailEnabled(user.email_notifications ?? true)
    }
  }, [user, profileForm])

  const onSaveProfile = async (data: ProfileForm) => {
    try {
      const updated = await updateProfile(data)
      updateUser(updated)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const onChangePassword = async (data: PasswordForm) => {
    try {
      await changePassword(data.old_password, data.new_password)
      toast.success('Password updated successfully')
      passwordForm.reset()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const saveNotificationPref = async (field: 'sms_notifications' | 'email_notifications', value: boolean) => {
    const setSaving = field === 'sms_notifications' ? setSavingSms : setSavingEmail
    const setLocal = field === 'sms_notifications' ? setSmsEnabled : setEmailEnabled
    const prev = field === 'sms_notifications' ? smsEnabled : emailEnabled

    setLocal(value)
    setSaving(true)
    try {
      const updated = await updateProfile({ [field]: value })
      updateUser(updated)
      toast.success(value ? 'Notifications enabled' : 'Notifications disabled')
    } catch (err) {
      setLocal(prev)
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const initials = user
    ? `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || user.email[0]?.toUpperCase()
    : '?'

  return (
    <div className="min-h-screen bg-gray-50/80 dark:bg-gray-950">
      <SEOHead title="Settings" description="Manage your ilacaawi account, notifications, and security." />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Settings</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Manage your profile, notifications, and account security.
          </p>
        </div>

        {/* Account summary */}
        <Card padding="lg" className="mb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-xl font-bold text-white shadow-lg">
                {initials}
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {user?.full_name || `${user?.first_name} ${user?.last_name}`.trim()}
                </p>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {user?.is_verified && <Badge variant="success">Verified</Badge>}
                  {user?.email_verified && <Badge variant="default">Email confirmed</Badge>}
                  <Badge variant="default" className="capitalize">{user?.role?.replace('_', ' ')}</Badge>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Profile */}
        <Card padding="lg" className="mb-6">
          <SectionHeader
            icon={UserCircleIcon}
            title="Profile"
            subtitle="Your public information and contact details"
          />
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="First name" {...profileForm.register('first_name')} error={profileForm.formState.errors.first_name?.message} />
              <Input label="Last name" {...profileForm.register('last_name')} error={profileForm.formState.errors.last_name?.message} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone" placeholder="63 456 7890" {...profileForm.register('phone')} />
              <Input label="City" placeholder="Hargeisa" {...profileForm.register('city')} />
            </div>
            <Textarea label="Bio" placeholder="Tell supporters a little about yourself..." {...profileForm.register('bio')} />
            <Button type="submit" isLoading={profileForm.formState.isSubmitting}>
              Save profile
            </Button>
          </form>
        </Card>

        {/* Notifications */}
        <Card padding="lg" className="mb-6">
          <SectionHeader
            icon={BellAlertIcon}
            title="Notifications"
            subtitle="Choose how ilacaawi keeps you updated"
          />
          <div className="space-y-6">
            <div className={cn(
              'rounded-2xl border p-4 transition-colors',
              emailEnabled
                ? 'border-primary/20 bg-primary/[0.03] dark:bg-primary/5'
                : 'border-gray-200 dark:border-gray-700',
            )}>
              <Toggle
                id="email-notifications"
                label="Email notifications"
                description="Receipts, campaign updates, donation alerts, and account messages"
                checked={emailEnabled}
                disabled={savingEmail}
                onChange={v => saveNotificationPref('email_notifications', v)}
              />
              <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                <EnvelopeIcon className="h-4 w-4" />
                Sent to {user?.email}
              </div>
            </div>

            <div className={cn(
              'rounded-2xl border p-4 transition-colors',
              smsEnabled
                ? 'border-primary/20 bg-primary/[0.03] dark:bg-primary/5'
                : 'border-gray-200 dark:border-gray-700',
            )}>
              <Toggle
                id="sms-notifications"
                label="SMS notifications"
                description="Payment confirmations and urgent alerts via text message"
                checked={smsEnabled}
                disabled={savingSms}
                onChange={v => saveNotificationPref('sms_notifications', v)}
              />
              <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                <DevicePhoneMobileIcon className="h-4 w-4" />
                {user?.phone ? `Sent to ${user.phone}` : 'Add a phone number in your profile to receive SMS'}
              </div>
            </div>

            <p className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-400">
              <strong className="font-semibold text-gray-800 dark:text-gray-200">Guest donations:</strong>{' '}
              Email and SMS confirmations are sent automatically when contact details are provided — guests cannot change these in Settings.
            </p>
          </div>
        </Card>

        {/* Payment details */}
        <Card padding="lg" className="mb-6">
          <SectionHeader
            icon={CreditCardIcon}
            title="Payment details"
            subtitle="Saved wallet numbers for faster payouts and donations"
          />
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="ZAAD number" placeholder="634567891" {...profileForm.register('zaad_number')} />
              <Input label="eDahab number" placeholder="634567891" {...profileForm.register('edahab_number')} />
            </div>
            <Input label="Bank account" placeholder="Account number or IBAN" {...profileForm.register('bank_account')} />
            <Button type="submit" variant="secondary" isLoading={profileForm.formState.isSubmitting}>
              Save payment details
            </Button>
          </form>
        </Card>

        {/* Security */}
        <Card padding="lg">
          <SectionHeader
            icon={ShieldCheckIcon}
            title="Security"
            subtitle="Update your password to keep your account safe"
          />

          {user?.has_password === false ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              You signed in with Google. Password login is not set up for this account.
            </div>
          ) : (
            <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
              <Input
                label="Current password"
                type="password"
                autoComplete="current-password"
                {...passwordForm.register('old_password')}
                error={passwordForm.formState.errors.old_password?.message}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register('new_password')}
                  error={passwordForm.formState.errors.new_password?.message}
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register('confirm_password')}
                  error={passwordForm.formState.errors.confirm_password?.message}
                />
              </div>
              <Button type="submit" variant="secondary" isLoading={passwordForm.formState.isSubmitting}>
                Update password
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}

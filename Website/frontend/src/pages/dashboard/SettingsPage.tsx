import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import { useAuth } from '../../contexts/AuthContext'
import { updateProfile, changePassword } from '../../services/authService'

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
  old_password: z.string().min(6),
  new_password: z.string().min(6),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] })

type ProfileForm = z.infer<typeof profileSchema>
type PasswordForm = z.infer<typeof passwordSchema>

export default function SettingsPage() {
  const { user, updateUser } = useAuth()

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
    }
  }, [user, profileForm])

  const onSaveProfile = async (data: ProfileForm) => {
    try {
      const updated = await updateProfile(data)
      updateUser(updated)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to update profile')
    }
  }

  const onChangePassword = async (data: PasswordForm) => {
    try {
      await changePassword(data.old_password, data.new_password)
      toast.success('Password changed')
      passwordForm.reset()
    } catch {
      toast.error('Failed to change password')
    }
  }

  return (
    <div className="space-y-8">
      <SEOHead title="Settings" />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-2">Settings</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Update your profile and account preferences.</p>
      <Card>
        <h2 className="font-semibold mb-4">Profile Settings</h2>
        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="First Name" {...profileForm.register('first_name')} error={profileForm.formState.errors.first_name?.message} />
            <Input label="Last Name" {...profileForm.register('last_name')} error={profileForm.formState.errors.last_name?.message} />
          </div>
          <Input label="Phone" {...profileForm.register('phone')} />
          <Input label="City" {...profileForm.register('city')} />
          <Textarea label="Bio" {...profileForm.register('bio')} />
          <h3 className="font-medium pt-2">Payment Details</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="ZAAD Number" {...profileForm.register('zaad_number')} />
            <Input label="eDahab Number" {...profileForm.register('edahab_number')} />
          </div>
          <Input label="Bank Account" {...profileForm.register('bank_account')} />
          <Button type="submit" isLoading={profileForm.formState.isSubmitting}>Save Profile</Button>
        </form>
      </Card>
      <Card>
        <h2 className="font-semibold mb-4">Change Password</h2>
        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
          <Input label="Current Password" type="password" {...passwordForm.register('old_password')} error={passwordForm.formState.errors.old_password?.message} />
          <Input label="New Password" type="password" {...passwordForm.register('new_password')} error={passwordForm.formState.errors.new_password?.message} />
          <Input label="Confirm New Password" type="password" {...passwordForm.register('confirm_password')} error={passwordForm.formState.errors.confirm_password?.message} />
          <Button type="submit" variant="secondary" isLoading={passwordForm.formState.isSubmitting}>Change Password</Button>
        </form>
      </Card>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  MapPinIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import Card from '../ui/Card'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import FileUpload from '../ui/FileUpload'
import FormSection from '../ui/FormSection'
import FormStepper, { type FormStep } from '../ui/FormStepper'
import { getCategories, createCampaign } from '../../services/campaignService'
import { getErrorMessage } from '../../lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { cn, getTodayDateInputValue } from '@/lib/utils'

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  goal_amount: z.coerce.number().min(100, 'Minimum goal is $100'),
  deadline: z.string().min(1, 'Set a deadline').refine(
    val => val >= getTodayDateInputValue(),
    'Deadline must be today or a future date',
  ),
  location: z.string().min(2, 'Location required'),
  city: z.string().min(2, 'City required'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  story: z.string().min(50, 'Story must be at least 50 characters'),
  phone_number: z.string().min(8, 'Phone number required'),
  zaad_number: z.string().optional(),
  edahab_number: z.string().optional(),
  bank_account: z.string().optional(),
  agreement: z.literal(true, { errorMap: () => ({ message: 'You must agree to the terms' }) }),
})

type FormData = z.infer<typeof schema>

const STEPS: FormStep[] = [
  { id: 'basics', title: 'Basics', icon: MegaphoneIcon },
  { id: 'story', title: 'Story', icon: DocumentTextIcon },
  { id: 'verify', title: 'Verify', icon: ShieldCheckIcon },
  { id: 'review', title: 'Review', icon: CheckCircleIcon },
]

const STEP_FIELDS: (keyof FormData)[][] = [
  ['title', 'goal_amount', 'deadline', 'location', 'city'],
  ['description', 'story'],
  ['phone_number'],
  ['agreement'],
]

interface CreateCampaignFormProps {
  adminMode?: boolean
  onSuccess?: () => void
  onCancel?: () => void
  inModal?: boolean
  cancelLabel?: string
}

function ReviewRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value) return null
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-0 dark:border-gray-800">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="max-w-[60%] text-right text-sm font-medium text-gray-900 dark:text-white">{value}</span>
    </div>
  )
}

export default function CreateCampaignForm({
  adminMode = false,
  onSuccess,
  onCancel,
  inModal = false,
  cancelLabel = 'Cancel',
}: CreateCampaignFormProps) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [step, setStep] = useState(0)
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [nationalId, setNationalId] = useState<File | null>(null)
  const [hospitalLetter, setHospitalLetter] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const minDeadline = useMemo(() => getTodayDateInputValue(), [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    watch,
    trigger,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      deadline: getTodayDateInputValue(),
      phone_number: user?.phone ?? '',
      zaad_number: user?.zaad_number ?? '',
      edahab_number: user?.edahab_number ?? '',
      bank_account: user?.bank_account ?? '',
    },
    mode: 'onChange',
  })

  const values = watch()
  const descriptionLen = values.description?.length ?? 0
  const storyLen = values.story?.length ?? 0

  useEffect(() => {
    if (!user) return
    const current = getValues()
    reset({
      ...current,
      phone_number: user.phone ?? current.phone_number ?? '',
      zaad_number: user.zaad_number ?? current.zaad_number ?? '',
      edahab_number: user.edahab_number ?? current.edahab_number ?? '',
      bank_account: user.bank_account ?? current.bank_account ?? '',
    })
  }, [user, reset, getValues])

  const goNext = async () => {
    const valid = await trigger(STEP_FIELDS[step])
    if (!valid) return
    setStep(s => Math.min(s + 1, STEPS.length - 1))
  }

  const goBack = () => setStep(s => Math.max(s - 1, 0))

  const onSubmit = async (data: FormData) => {
    const defaultCategoryId = categories?.[0]?.id
    if (!defaultCategoryId) {
      toast.error('Unable to create campaign right now. Please try again.')
      return
    }

    setIsSubmitting(true)
    try {
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'agreement') formData.append(key, String(value))
      })
      formData.append('category', String(defaultCategoryId))
      if (coverImage) formData.append('cover_image', coverImage)
      if (nationalId) formData.append('national_id', nationalId)
      if (hospitalLetter) formData.append('hospital_letter', hospitalLetter)
      await createCampaign(formData)
      await queryClient.invalidateQueries({ queryKey: ['my-campaigns'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] })
      reset()
      setStep(0)
      setCoverImage(null)
      setNationalId(null)
      setHospitalLetter(null)
      if (adminMode) {
        toast.success('Campaign created and added to the review queue.')
      } else {
        toast.success('Your campaign was submitted. Please wait for admin to approve your campaign.', {
          duration: 6000,
        })
      }
      onSuccess?.()
    } catch (err) {
      toast.error(getErrorMessage(err) || 'Failed to create campaign')
    } finally {
      setIsSubmitting(false)
    }
  }

  const stepContent = (
    <>
      {step === 0 && (
        <FormSection
          title="Campaign basics"
          description="Tell us what you're raising funds for and set your goal."
          icon={MegaphoneIcon}
          variant="card"
        >
          <Input
            label="Campaign Title"
            placeholder="e.g. Help Ahmed's Medical Treatment"
            {...register('title')}
            error={errors.title?.message}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Goal Amount ($)"
              type="number"
              min={100}
              placeholder="5000"
              {...register('goal_amount')}
              error={errors.goal_amount?.message}
            />
            <Input
              label="Deadline"
              type="date"
              min={minDeadline}
              {...register('deadline', {
                onChange: (e) => {
                  const value = e.target.value
                  if (value && value < minDeadline) {
                    setValue('deadline', minDeadline, { shouldValidate: true })
                  }
                },
              })}
              error={errors.deadline?.message}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Location"
              placeholder="Neighborhood or district"
              {...register('location')}
              error={errors.location?.message}
            />
            <Input
              label="City"
              placeholder="Hargeisa"
              {...register('city')}
              error={errors.city?.message}
            />
          </div>
        </FormSection>
      )}

      {step === 1 && (
        <FormSection
          title="Tell your story"
          description="A compelling story helps donors connect with your cause."
          icon={DocumentTextIcon}
          variant="card"
        >
          <div>
            <Textarea
              label="Short Description"
              placeholder="A brief summary that appears on campaign cards..."
              rows={3}
              {...register('description')}
              error={errors.description?.message}
            />
            <p className={cn('mt-1 text-xs', descriptionLen >= 20 ? 'text-emerald-600' : 'text-gray-400')}>
              {descriptionLen}/20 characters minimum
            </p>
          </div>
          <div>
            <Textarea
              label="Full Story"
              placeholder="Share the full background, why you need help, and how donations will be used..."
              rows={6}
              {...register('story')}
              error={errors.story?.message}
            />
            <p className={cn('mt-1 text-xs', storyLen >= 50 ? 'text-emerald-600' : 'text-gray-400')}>
              {storyLen}/50 characters minimum
            </p>
          </div>
          <FileUpload
            label="Cover Image"
            accept="image/jpeg,image/png,image/webp"
            value={coverImage}
            onChange={setCoverImage}
            variant="image"
            hint="Recommended 1200×630px · PNG or JPG"
          />
        </FormSection>
      )}

      {step === 2 && (
        <>
          <FormSection
            title="Verification documents"
            description="Upload documents to help admins verify your campaign faster."
            icon={ShieldCheckIcon}
            variant="card"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FileUpload
                label="National ID"
                accept=".pdf,image/jpeg,image/png"
                value={nationalId}
                onChange={setNationalId}
                variant="document"
                hint="PDF, PNG, or JPG"
              />
              <FileUpload
                label="Hospital Letter"
                accept=".pdf,image/jpeg,image/png"
                value={hospitalLetter}
                onChange={setHospitalLetter}
                variant="document"
                hint="Required for medical campaigns"
              />
            </div>
          </FormSection>

          <FormSection
            title="Contact & payment details"
            description="How donors can reach you and send funds via East Africa payment methods."
            icon={BanknotesIcon}
            variant="card"
          >
            <Input
              label="Phone Number"
              type="tel"
              placeholder="+252 63 XXX XXXX"
              {...register('phone_number')}
              error={errors.phone_number?.message}
            />
            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
              <Input label="ZAAD Number" placeholder="63XXXXXXX" {...register('zaad_number')} />
              <Input label="eDahab Number" placeholder="65XXXXXXX" {...register('edahab_number')} />
              <Input label="Bank Account" placeholder="Account number" {...register('bank_account')} />
            </div>
          </FormSection>
        </>
      )}

      {step === 3 && (
        <>
          <FormSection
            title="Review your campaign"
            description="Check everything looks correct before submitting for admin approval."
            icon={CheckCircleIcon}
            variant="card"
          >
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900/50">
              <ReviewRow label="Title" value={values.title} />
              <ReviewRow label="Goal" value={values.goal_amount ? `$${values.goal_amount}` : null} />
              <ReviewRow label="Deadline" value={values.deadline} />
              <ReviewRow label="Location" value={[values.location, values.city].filter(Boolean).join(', ')} />
              <ReviewRow label="Cover Image" value={coverImage?.name ?? 'Not uploaded'} />
              <ReviewRow label="Phone" value={values.phone_number} />
              {(values.zaad_number || values.edahab_number || values.bank_account) && (
                <ReviewRow
                  label="Payment"
                  value={[values.zaad_number && `ZAAD: ${values.zaad_number}`, values.edahab_number && `eDahab: ${values.edahab_number}`, values.bank_account && `Bank: ${values.bank_account}`].filter(Boolean).join(' · ')}
                />
              )}
            </div>
          </FormSection>

          {!adminMode && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100">
              <ClockIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                After submission, your campaign enters <strong>Waiting</strong> status. An admin will review and approve it before it goes live.
              </p>
            </div>
          )}

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 transition hover:border-primary/30 dark:border-gray-700 dark:bg-gray-900/50">
            <input type="checkbox" {...register('agreement')} className="mt-0.5 h-5 w-5 shrink-0 rounded accent-primary" />
            <span className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              I confirm that all information provided is accurate and I agree to ilacaawi&apos;s{' '}
              <Link to="/terms" className="font-medium text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                terms of service
              </Link>
              .
            </span>
          </label>
          {errors.agreement && <p className="text-sm text-red-500">{errors.agreement.message}</p>}
        </>
      )}
    </>
  )

  const footer = (
    <div className={cn(
      'flex items-center justify-between gap-3 border-t border-gray-200 pt-4 dark:border-gray-800',
      inModal && '-mx-4 -mb-[max(0px,env(safe-area-inset-bottom))] mt-2 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur dark:bg-gray-950/95 md:-mx-6 md:px-6 md:pb-5',
    )}>
      <div className="flex gap-2">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={goBack}>
            <ArrowLeftIcon className="h-4 w-4" />
            Back
          </Button>
        ) : onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            <ArrowLeftIcon className="h-4 w-4" />
            {cancelLabel}
          </Button>
        ) : (
          <span />
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        Step {step + 1} of {STEPS.length}
      </div>

      {step < STEPS.length - 1 ? (
        <Button type="button" onClick={goNext}>
          Continue
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      ) : (
        <Button type="submit" isLoading={isSubmitting}>
          {adminMode ? 'Submit Campaign' : 'Submit for Approval'}
        </Button>
      )}
    </div>
  )

  const formInner = (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormStepper
        steps={STEPS}
        currentStep={step}
        onStepClick={index => setStep(index)}
        compact={inModal}
      />
      <div className="min-h-[320px]">{stepContent}</div>
      {footer}
    </form>
  )

  if (inModal) return formInner

  return (
    <div className="space-y-6">
      {!adminMode && (
        <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <MapPinIcon className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Start New Campaign</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Complete all steps below. Your campaign will be reviewed by our admin team before going live.
            </p>
          </div>
        </div>
      )}
      <Card className="p-6">{formInner}</Card>
    </div>
  )
}

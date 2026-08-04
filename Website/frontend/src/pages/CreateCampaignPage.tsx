import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import SEOHead from '../components/layout/SEOHead'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Select from '../components/ui/Select'
import { getCategories, createCampaign } from '../services/campaignService'
import { useAuth } from '../contexts/AuthContext'

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  category: z.string().min(1, 'Select a category'),
  goal_amount: z.coerce.number().min(100, 'Minimum goal is $100'),
  deadline: z.string().min(1, 'Set a deadline'),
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

export default function CreateCampaignPage() {
  const navigate = useNavigate()
  const { isAuthenticated, isLoading } = useAuth()
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [nationalId, setNationalId] = useState<File | null>(null)
  const [hospitalLetter, setHospitalLetter] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate('/login')
  }, [isAuthenticated, isLoading, navigate])

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'agreement') formData.append(key, String(value))
      })
      if (coverImage) formData.append('cover_image', coverImage)
      if (nationalId) formData.append('national_id', nationalId)
      if (hospitalLetter) formData.append('hospital_letter', hospitalLetter)
      const campaign = await createCampaign(formData)
      toast.success('Campaign submitted for review!')
      navigate(`/campaigns/${campaign.slug}`)
    } catch {
      toast.error('Failed to create campaign')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading || !isAuthenticated) return null

  return (
    <>
      <SEOHead title="Create Campaign" />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Create a Campaign</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">Start raising funds for your cause. Campaigns are reviewed before going live.</p>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card className="space-y-6">
            <Input label="Campaign Title" {...register('title')} error={errors.title?.message} />
            <Select label="Category" options={[{ value: '', label: 'Select category' }, ...(categories?.map(c => ({ value: String(c.id), label: c.name })) ?? [])]} {...register('category')} error={errors.category?.message} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Goal Amount ($)" type="number" {...register('goal_amount')} error={errors.goal_amount?.message} />
              <Input label="Deadline" type="date" {...register('deadline')} error={errors.deadline?.message} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Location" {...register('location')} error={errors.location?.message} />
              <Input label="City" {...register('city')} error={errors.city?.message} />
            </div>
            <Textarea label="Short Description" {...register('description')} error={errors.description?.message} />
            <Textarea label="Full Story" rows={6} {...register('story')} error={errors.story?.message} />
            <div><label className="block text-sm font-medium mb-1.5">Cover Image</label><input type="file" accept="image/*" onChange={e => setCoverImage(e.target.files?.[0] ?? null)} className="w-full text-sm" /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1.5">National ID</label><input type="file" accept=".pdf,.jpg,.png" onChange={e => setNationalId(e.target.files?.[0] ?? null)} className="w-full text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1.5">Hospital Letter</label><input type="file" accept=".pdf,.jpg,.png" onChange={e => setHospitalLetter(e.target.files?.[0] ?? null)} className="w-full text-sm" /></div>
            </div>
            <Input label="Phone Number" {...register('phone_number')} error={errors.phone_number?.message} />
            <div className="grid sm:grid-cols-3 gap-4">
              <Input label="ZAAD Number" {...register('zaad_number')} />
              <Input label="eDahab Number" {...register('edahab_number')} />
              <Input label="Bank Account" {...register('bank_account')} />
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" {...register('agreement')} className="w-5 h-5 mt-0.5 rounded accent-primary" />
              <span className="text-sm">I confirm that all information provided is accurate and I agree to Caawi&apos;s terms of service.</span>
            </label>
            {errors.agreement && <p className="text-sm text-red-500">{errors.agreement.message}</p>}
            <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>Submit Campaign</Button>
          </Card>
        </form>
      </div>
    </>
  )
}

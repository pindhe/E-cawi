import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import SEOHead from '@/components/layout/SEOHead'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type FormData = z.infer<typeof schema>

export default function ContactPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (_data: FormData) => {
    toast.success('Message sent! We will get back to you soon.')
    reset()
  }

  return (
    <>
      <SEOHead title="Contact Us" />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Contact Us</h1>
        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <p className="mb-4">Have questions? We&apos;d love to hear from you.</p>
            <div className="space-y-3 text-sm">
              <p><strong>Email:</strong> support@caawi.so</p>
              <p><strong>Phone:</strong> +252 63 000 0000</p>
              <p><strong>Address:</strong> Hargeisa, Somaliland</p>
            </div>
          </Card>
          <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="Name" {...register('name')} error={errors.name?.message} />
              <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
              <Input label="Subject" {...register('subject')} error={errors.subject?.message} />
              <Textarea label="Message" rows={5} {...register('message')} error={errors.message?.message} />
              <Button type="submit" fullWidth isLoading={isSubmitting}>Send Message</Button>
            </form>
          </Card>
        </div>
      </div>
    </>
  )
}

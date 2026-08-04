import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import {
  EnvelopeIcon, PhoneIcon, MapPinIcon, ClockIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout from '@/components/layout/MarketingPageLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(3, 'Please select a topic'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type FormData = z.infer<typeof schema>

const contactMethods = [
  {
    icon: EnvelopeIcon,
    label: 'Email',
    value: 'support@caawi.so',
    href: 'mailto:support@caawi.so',
    description: 'We reply within 24 hours',
  },
  {
    icon: PhoneIcon,
    label: 'Phone',
    value: '+252 63 456 7890',
    href: 'tel:+252634567890',
    description: 'Sat – Thu, 8 AM – 6 PM',
  },
  {
    icon: MapPinIcon,
    label: 'Office',
    value: 'Hargeisa, Somaliland',
    href: undefined,
    description: 'Visit by appointment',
  },
]

const inquiryTypes = [
  'General Inquiry',
  'Campaign Support',
  'Donation Issue',
  'Account Help',
  'Partnership',
  'Press & Media',
]

export default function ContactPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (_data: FormData) => {
    await new Promise(r => setTimeout(r, 800))
    toast.success('Message sent! We will get back to you within 24 hours.')
    reset()
  }

  return (
    <MarketingPageLayout
      title="Contact Us"
      subtitle="Have a question, need help with a campaign, or want to partner with Caawi? We'd love to hear from you."
      seoDescription="Contact Caawi support — email, phone, and contact form for campaign and donation help."
      breadcrumbs={[{ label: 'Contact' }]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-5 lg:gap-12">
        <div className="space-y-6 lg:col-span-2">
          {contactMethods.map(method => (
            <Card key={method.label} padding="lg" hover={!!method.href}>
              {method.href ? (
                <a href={method.href} className="flex gap-4">
                  <ContactMethodContent method={method} />
                </a>
              ) : (
                <div className="flex gap-4">
                  <ContactMethodContent method={method} />
                </div>
              )}
            </Card>
          ))}

          <Card padding="lg" className="bg-gradient-to-br from-primary/5 to-secondary/5">
            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <ClockIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold">Support Hours</h3>
                <ul className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex justify-between gap-4"><span>Saturday – Thursday</span><span>8:00 AM – 6:00 PM</span></li>
                  <li className="flex justify-between gap-4"><span>Friday</span><span>Closed</span></li>
                </ul>
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <ChatBubbleLeftRightIcon className="h-8 w-8 text-primary" />
            <h3 className="mt-3 font-bold">Before You Write</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Check our <a href="/faq" className="text-primary hover:underline">FAQ</a> and{' '}
              <a href="/help" className="text-primary hover:underline">Help Center</a> — your question
              may already be answered.
            </p>
          </Card>
        </div>

        <Card padding="lg" className="lg:col-span-3">
          <h2 className="text-xl font-bold">Send a Message</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Fill out the form below and our team will respond as soon as possible.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Full Name" placeholder="Ahmed Hassan" {...register('name')} error={errors.name?.message} />
              <Input label="Email Address" type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
            </div>
            <div>
              <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Subject
              </label>
              <select
                id="subject"
                {...register('subject')}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">Select a topic...</option>
                {inquiryTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              {errors.subject && <p className="mt-1 text-sm text-red-500">{errors.subject.message}</p>}
            </div>
            <Textarea
              label="Message"
              rows={6}
              placeholder="Tell us how we can help..."
              {...register('message')}
              error={errors.message?.message}
            />
            <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
              Send Message
            </Button>
          </form>
        </Card>
      </div>

      <div className="mt-12 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
        <div className="flex aspect-[21/9] min-h-[200px] items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800">
          <div className="text-center">
            <MapPinIcon className="mx-auto h-10 w-10 text-primary" />
            <p className="mt-3 font-semibold text-gray-900 dark:text-white">Hargeisa, Somaliland</p>
            <p className="text-sm text-gray-500">Caawi Headquarters</p>
          </div>
        </div>
      </div>
    </MarketingPageLayout>
  )
}

function ContactMethodContent({ method }: {
  method: typeof contactMethods[number]
}) {
  return (
    <>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <method.icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{method.label}</p>
        <p className="mt-0.5 font-semibold text-gray-900 dark:text-white">{method.value}</p>
        <p className="mt-1 text-sm text-gray-500">{method.description}</p>
      </div>
    </>
  )
}

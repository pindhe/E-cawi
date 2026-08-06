import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  EnvelopeIcon, PhoneIcon, MapPinIcon, ClockIcon,
  ChatBubbleLeftRightIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline'
import MarketingPageLayout from '@/components/layout/MarketingPageLayout'
import { MarketingPageError, MarketingPageLoading } from '@/components/layout/MarketingPageStates'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import { getSiteSettings, submitContact } from '@/services/contentService'
import { getErrorMessage } from '@/lib/api'
import type { ContactFormData } from '@/types'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(3, 'Please select a topic'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export default function ContactPage() {
  const { data: settings, isLoading, isError } = useQuery({
    queryKey: ['site-settings'],
    queryFn: getSiteSettings,
    staleTime: 10 * 60 * 1000,
  })

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ContactFormData>({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: submitContact,
    onSuccess: (data) => {
      toast.success(data.message)
      reset()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const onSubmit = (data: ContactFormData) => mutation.mutate(data)

  const contactMethods = settings ? [
    {
      icon: EnvelopeIcon,
      label: 'Email',
      value: settings.support_email,
      href: `mailto:${settings.support_email}`,
      description: settings.response_time,
    },
    {
      icon: PhoneIcon,
      label: 'Phone',
      value: settings.support_phone,
      href: `tel:${settings.support_phone.replace(/\s/g, '')}`,
      description: settings.support_hours_weekdays,
    },
    {
      icon: MapPinIcon,
      label: 'Office',
      value: settings.office_address,
      href: undefined,
      description: 'Visit by appointment',
    },
  ] : []

  const inquiryTypes = settings?.inquiry_types?.length
    ? settings.inquiry_types
    : ['General Inquiry', 'Campaign Support', 'Donation Issue', 'Account Help', 'Partnership', 'Press & Media']

  return (
    <MarketingPageLayout
      title="Contact Us"
      subtitle="Have a question, need help with a campaign, or want to partner with ilacaawi? We'd love to hear from you."
      seoDescription="Contact ilacaawi support — email, phone, and contact form for campaign and donation help."
      breadcrumbs={[{ label: 'Contact' }]}
      wide
    >
      {isLoading && <MarketingPageLoading title="Loading contact information" />}
      {isError && <MarketingPageError title="Could not load contact details" />}

      {settings && (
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
                    <li>{settings.support_hours_weekdays}</li>
                    <li>{settings.support_hours_friday}</li>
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
            {mutation.isSuccess ? (
              <div className="flex flex-col items-center py-12 text-center">
                <CheckCircleIcon className="h-16 w-16 text-green-500" />
                <h2 className="mt-4 text-xl font-bold">Message Sent!</h2>
                <p className="mt-2 max-w-sm text-sm text-gray-600 dark:text-gray-400">
                  Thank you for reaching out. A confirmation email was sent to you, and our team will respond within 24 hours on business days.
                </p>
                <Button className="mt-6" onClick={() => { mutation.reset(); reset() }}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <>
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
                  <Button type="submit" fullWidth size="lg" isLoading={isSubmitting || mutation.isPending}>
                    Send Message
                  </Button>
                </form>
              </>
            )}
          </Card>
        </div>
      )}

      {settings && (
        <div className="mt-12 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className="flex aspect-[21/9] min-h-[200px] items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800">
            <div className="text-center">
              <MapPinIcon className="mx-auto h-10 w-10 text-primary" />
              <p className="mt-3 font-semibold text-gray-900 dark:text-white">{settings.office_address}</p>
              <p className="text-sm text-gray-500">{settings.office_label}</p>
            </div>
          </div>
        </div>
      )}
    </MarketingPageLayout>
  )
}

function ContactMethodContent({ method }: {
  method: { icon: typeof EnvelopeIcon; label: string; value: string; description: string }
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

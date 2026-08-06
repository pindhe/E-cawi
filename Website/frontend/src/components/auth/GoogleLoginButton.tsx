import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import GoogleIcon from '@/components/ui/GoogleIcon'
import { getErrorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import * as authService from '@/services/authService'
import { getPostLoginPath } from '@/lib/authUtils'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
        }
      }
    }
  }
}

interface GoogleLoginButtonProps {
  className?: string
  fullWidth?: boolean
}

function decodeGoogleJwt(token: string): {
  sub: string
  email: string
  given_name?: string
  family_name?: string
  picture?: string
} {
  const payload = token.split('.')[1]
  return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
}

export default function GoogleLoginButton({ className, fullWidth = true }: GoogleLoginButtonProps) {
  const { refreshUser } = useAuth()
  const hiddenButtonRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

  useEffect(() => {
    if (!clientId || !hiddenButtonRef.current) return undefined

    const scriptId = 'google-identity-services'
    const initGoogle = () => {
      if (!window.google || !hiddenButtonRef.current) return

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential: string }) => {
          setLoading(true)
          try {
            const profile = decodeGoogleJwt(response.credential)
            const { tokens } = await authService.googleLogin({
              google_id: profile.sub,
              email: profile.email,
              first_name: profile.given_name ?? '',
              last_name: profile.family_name ?? '',
            })
            localStorage.setItem('access_token', tokens.access)
            localStorage.setItem('refresh_token', tokens.refresh)
            await refreshUser()
            toast.success('Signed in with Google')
            const me = await authService.getMe()
            window.location.href = getPostLoginPath(me)
          } catch (err) {
            toast.error(getErrorMessage(err) || 'Google sign-in failed')
          } finally {
            setLoading(false)
          }
        },
      })

      hiddenButtonRef.current.innerHTML = ''
      window.google.accounts.id.renderButton(hiddenButtonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        width: 400,
        text: 'continue_with',
      })
      setReady(true)
    }

    if (document.getElementById(scriptId)) {
      initGoogle()
      return undefined
    }

    const script = document.createElement('script')
    script.id = scriptId
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = initGoogle
    document.body.appendChild(script)

    return () => {
      hiddenButtonRef.current?.replaceChildren()
      setReady(false)
    }
  }, [clientId, refreshUser])

  const handleClick = () => {
    if (!clientId) {
      toast.error('Google sign-in is not configured yet')
      return
    }
    if (!ready) {
      toast.loading('Loading Google sign-in...')
      return
    }
    const googleBtn = hiddenButtonRef.current?.querySelector('[role="button"]') as HTMLElement | null
    googleBtn?.click()
  }

  return (
    <div className={cn(fullWidth ? 'w-full' : 'flex justify-center', className)}>
      <div ref={hiddenButtonRef} className="pointer-events-none absolute opacity-0" aria-hidden tabIndex={-1} />
      <button
        type="button"
        disabled={loading}
        onClick={handleClick}
        aria-label="Continue with Google"
        className={cn(
          'inline-flex items-center justify-center gap-3 rounded-[14px] border border-gray-200 bg-white font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 active:scale-[0.99] disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700/80',
          fullWidth ? 'min-h-12 w-full px-4 text-sm' : 'h-12 w-12',
        )}
      >
        <GoogleIcon className="h-5 w-5 shrink-0" />
        {fullWidth && <span>{loading ? 'Connecting…' : 'Continue with Google'}</span>}
      </button>
    </div>
  )
}

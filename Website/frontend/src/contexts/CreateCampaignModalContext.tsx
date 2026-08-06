import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, MegaphoneIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Modal from '@/components/ui/Modal'
import CreateCampaignForm from '@/components/campaigns/CreateCampaignForm'
import { useAuth } from '@/contexts/AuthContext'
import {
  buildCurrentPath,
  getCreateCampaignReturnPath,
  saveCreateCampaignReturnPath,
} from '@/lib/createCampaignReturn'

interface CreateCampaignModalContextValue {
  openCreateModal: (returnTo?: string) => void
  closeCreateModal: () => void
  returnPath: string
}

const CreateCampaignModalContext = createContext<CreateCampaignModalContextValue>({
  openCreateModal: () => {},
  closeCreateModal: () => {},
  returnPath: '/',
})

export function useCreateCampaignModal() {
  return useContext(CreateCampaignModalContext)
}

export function CreateCampaignModalProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const returnPathRef = useRef('/')

  const resolveReturnPath = useCallback((explicit?: string) => {
    if (explicit) return explicit
    const current = buildCurrentPath(location.pathname, location.search, location.hash)
    if (current !== '/campaigns/create') return current
    return getCreateCampaignReturnPath('/')
  }, [location.pathname, location.search, location.hash])

  const openCreateModal = useCallback((returnTo?: string) => {
    if (!isAuthenticated) {
      const back = resolveReturnPath(returnTo)
      saveCreateCampaignReturnPath(back)
      navigate('/login', { state: { from: { pathname: '/campaigns/create' } } })
      return
    }

    const back = resolveReturnPath(returnTo)
    returnPathRef.current = back
    saveCreateCampaignReturnPath(back)
    setOpen(true)

    if (location.pathname === '/campaigns/create') {
      navigate(back, { replace: true })
    }
  }, [isAuthenticated, location.pathname, navigate, resolveReturnPath])

  const closeCreateModal = useCallback(() => {
    setOpen(false)
    const back = returnPathRef.current || getCreateCampaignReturnPath('/')
    if (location.pathname === '/campaigns/create') {
      navigate(back, { replace: true })
    }
  }, [location.pathname, navigate])

  const handleSuccess = useCallback(() => {
    closeCreateModal()
  }, [closeCreateModal])

  const returnPath = returnPathRef.current || getCreateCampaignReturnPath('/')

  return (
    <CreateCampaignModalContext.Provider value={{ openCreateModal, closeCreateModal, returnPath }}>
      {children}
      <Modal
        isOpen={open}
        onClose={closeCreateModal}
        size="2xl"
        mobileFullscreen
        header={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closeCreateModal}
              className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-[12px] text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 md:hidden dark:hover:bg-gray-800 dark:hover:text-white"
              aria-label="Back"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30 sm:flex">
                <MegaphoneIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-bold text-gray-900 dark:text-white sm:text-xl">
                  Start New Campaign
                </h3>
                <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                  Submit for admin review — returns to your previous page when done
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeCreateModal}
              className="hidden min-h-10 min-w-10 shrink-0 items-center justify-center rounded-[12px] p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 md:inline-flex dark:hover:bg-gray-800 dark:hover:text-gray-200"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        }
      >
        <CreateCampaignForm
          key={open ? 'create-open' : 'create-closed'}
          inModal
          onCancel={closeCreateModal}
          onSuccess={handleSuccess}
          cancelLabel="Back"
        />
      </Modal>
    </CreateCampaignModalContext.Provider>
  )
}

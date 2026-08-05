import { createContext, useContext, useState, type ReactNode } from 'react'
import { MegaphoneIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Modal from '@/components/ui/Modal'
import CreateCampaignForm from '@/components/campaigns/CreateCampaignForm'
import { useAuth } from '@/contexts/AuthContext'

interface CreateCampaignModalContextValue {
  openCreateModal: () => void
  closeCreateModal: () => void
}

const CreateCampaignModalContext = createContext<CreateCampaignModalContextValue>({
  openCreateModal: () => {},
  closeCreateModal: () => {},
})

export function useCreateCampaignModal() {
  return useContext(CreateCampaignModalContext)
}

export function CreateCampaignModalProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [open, setOpen] = useState(false)

  const openCreateModal = () => {
    if (!isAuthenticated) return
    setOpen(true)
  }

  const closeCreateModal = () => setOpen(false)

  return (
    <CreateCampaignModalContext.Provider value={{ openCreateModal, closeCreateModal }}>
      {children}
      <Modal
        isOpen={open}
        onClose={closeCreateModal}
        size="2xl"
        header={
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
                <MegaphoneIcon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Start New Campaign</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Complete the steps below — your campaign will be reviewed by admin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeCreateModal}
              className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        }
      >
        <CreateCampaignForm inModal onCancel={closeCreateModal} onSuccess={closeCreateModal} />
      </Modal>
    </CreateCampaignModalContext.Provider>
  )
}

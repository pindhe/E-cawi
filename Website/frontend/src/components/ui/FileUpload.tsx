import { useId, useRef, useState, type DragEvent } from 'react'
import {
  ArrowUpTrayIcon,
  DocumentIcon,
  PhotoIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  label: string
  accept: string
  value: File | null
  onChange: (file: File | null) => void
  hint?: string
  error?: string
  variant?: 'image' | 'document'
  required?: boolean
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileUpload({
  label,
  accept,
  value,
  onChange,
  hint,
  error,
  variant = 'document',
  required,
}: FileUploadProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const handleFile = (file: File | null) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    if (file && variant === 'image' && file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file))
    } else {
      setPreviewUrl(null)
    }
    onChange(file)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const openPicker = () => inputRef.current?.click()

  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={e => handleFile(e.target.files?.[0] ?? null)}
      />

      {value ? (
        <div
          className={cn(
            'relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50',
            error && 'border-red-500',
          )}
        >
          {variant === 'image' && previewUrl ? (
            <div className="relative aspect-[21/9] w-full bg-gray-100 dark:bg-gray-900">
              <img src={previewUrl} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => handleFile(null)}
                className="absolute right-2 top-2 rounded-lg bg-black/60 p-1.5 text-white transition hover:bg-black/80"
                aria-label="Remove file"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <DocumentIcon className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{value.name}</p>
                <p className="text-xs text-gray-500">{formatFileSize(value.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => handleFile(null)}
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
                aria-label="Remove file"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}
          {variant === 'image' && previewUrl && (
            <div className="border-t border-gray-200 px-4 py-2 dark:border-gray-700">
              <button
                type="button"
                onClick={openPicker}
                className="text-xs font-medium text-primary hover:underline"
              >
                Change image
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            'flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition',
            'border-gray-200 bg-white hover:border-primary/40 hover:bg-primary/5',
            'dark:border-gray-700 dark:bg-gray-800/30 dark:hover:border-primary/40 dark:hover:bg-primary/10',
            dragOver && 'border-primary bg-primary/5 dark:bg-primary/10',
            error && 'border-red-500',
          )}
        >
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            {variant === 'image' ? (
              <PhotoIcon className="h-5 w-5 text-primary" />
            ) : (
              <ArrowUpTrayIcon className="h-5 w-5 text-primary" />
            )}
          </div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Click to upload or drag and drop
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {hint ?? (variant === 'image' ? 'PNG, JPG up to 5MB' : 'PDF, PNG, or JPG')}
          </p>
        </button>
      )}

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  )
}

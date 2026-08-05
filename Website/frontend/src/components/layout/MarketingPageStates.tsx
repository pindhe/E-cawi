interface MarketingPageStateProps {
  title: string
  message?: string
}

export function MarketingPageLoading({ title, message = 'Loading...' }: MarketingPageStateProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-20">
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-primary dark:border-gray-700" />
      <p className="mt-4 text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-1 text-xs text-gray-400">{message}</p>
    </div>
  )
}

export function MarketingPageError({ title, message = 'Please try again later.' }: MarketingPageStateProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-6 py-16 text-center dark:border-red-900/50 dark:bg-red-950/30">
      <p className="font-semibold text-red-700 dark:text-red-300">{title}</p>
      <p className="mt-2 max-w-md text-sm text-red-600/80 dark:text-red-400/80">{message}</p>
    </div>
  )
}

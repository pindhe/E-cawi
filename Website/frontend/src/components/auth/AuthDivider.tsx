export default function AuthDivider() {
  return (
    <div className="relative my-5 sm:my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-gray-200 dark:border-gray-800" />
      </div>
      <div className="relative flex justify-center text-xs sm:text-sm">
        <span className="bg-white px-3 text-gray-400 dark:bg-gray-900">or continue with email</span>
      </div>
    </div>
  )
}

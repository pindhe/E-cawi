import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import '@/i18n'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Layout from '@/components/layout/Layout'
import HomePage from '@/pages/HomePage'
import CampaignDetailPage from '@/pages/CampaignDetailPage'
import DonatePage from '@/pages/DonatePage'
import CreateCampaignPage from '@/pages/CreateCampaignPage'
import SearchPage from '@/pages/SearchPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'
import DashboardLayout from '@/pages/dashboard/DashboardLayout'
import ProfilePage from '@/pages/dashboard/ProfilePage'
import MyCampaignsPage from '@/pages/dashboard/MyCampaignsPage'
import DonationHistoryPage from '@/pages/dashboard/DonationHistoryPage'
import SavedCampaignsPage from '@/pages/dashboard/SavedCampaignsPage'
import NotificationsPage from '@/pages/dashboard/NotificationsPage'
import SettingsPage from '@/pages/dashboard/SettingsPage'
import AdminLayout from '@/pages/admin/AdminLayout'
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminCampaignsPage from '@/pages/admin/AdminCampaignsPage'
import AdminUsersPage from '@/pages/admin/AdminUsersPage'
import AboutPage from '@/pages/AboutPage'
import ContactPage from '@/pages/ContactPage'
import FAQPage from '@/pages/FAQPage'
import PrivacyPage from '@/pages/PrivacyPage'
import TermsPage from '@/pages/TermsPage'
import HelpPage from '@/pages/HelpPage'
import BlogPage from '@/pages/BlogPage'
import BlogPostPage from '@/pages/BlogPostPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Auth pages — no navbar/footer */}
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />

              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="campaigns/:slug" element={<CampaignDetailPage />} />
                <Route path="campaigns/:slug/donate" element={<DonatePage />} />
                <Route path="campaigns/create" element={<CreateCampaignPage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="reset-password" element={<ResetPasswordPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="faq" element={<FAQPage />} />
                <Route path="privacy" element={<PrivacyPage />} />
                <Route path="terms" element={<TermsPage />} />
                <Route path="help" element={<HelpPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:slug" element={<BlogPostPage />} />
                <Route path="dashboard" element={<DashboardLayout />}>
                  <Route index element={<ProfilePage />} />
                  <Route path="campaigns" element={<MyCampaignsPage />} />
                  <Route path="donations" element={<DonationHistoryPage />} />
                  <Route path="saved" element={<SavedCampaignsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="campaigns" element={<AdminCampaignsPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: '12px', background: 'var(--bg)', color: 'var(--text)' },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}


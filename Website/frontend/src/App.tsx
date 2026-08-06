import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import '@/i18n'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Layout, { OpenCreateCampaignModal } from '@/components/layout/Layout'
import HomePage from '@/pages/HomePage'
import CampaignDetailPage from '@/pages/CampaignDetailPage'
import DonatePage from '@/pages/DonatePage'
import CreateCampaignPage from '@/pages/CreateCampaignPage'
import SearchPage from '@/pages/SearchPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'
import RequireAuth from '@/components/auth/RequireAuth'
import MyCampaignsPage from '@/pages/dashboard/MyCampaignsPage'
import SettingsPage from '@/pages/dashboard/SettingsPage'
import NotificationsPage from '@/pages/dashboard/NotificationsPage'
import AdminLayout from '@/pages/admin/AdminLayout'
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminCampaignsPage from '@/pages/admin/AdminCampaignsPage'
import AdminUsersPage from '@/pages/admin/AdminUsersPage'
import AdminReportsPage from '@/pages/admin/AdminReportsPage'
import AboutPage from '@/pages/AboutPage'
import ContactPage from '@/pages/ContactPage'
import FAQPage from '@/pages/FAQPage'
import PrivacyPage from '@/pages/PrivacyPage'
import TermsPage from '@/pages/TermsPage'
import HelpPage from '@/pages/HelpPage'
import HelpArticlePage from '@/pages/HelpArticlePage'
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
              <Route path="campaigns/:slug/donate" element={<DonatePage />} />

              {/* Admin — no site navbar/footer */}
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="campaigns" element={<AdminCampaignsPage />} />
                <Route path="campaigns/create" element={<CreateCampaignPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
              </Route>

              {/* Legacy user dashboard — removed; send to home */}
              <Route path="dashboard/*" element={<Navigate to="/" replace />} />

              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="campaigns/:slug" element={<CampaignDetailPage />} />
                <Route path="campaigns/create" element={<OpenCreateCampaignModal />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="my-campaigns" element={<RequireAuth><MyCampaignsPage /></RequireAuth>} />
                <Route path="settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
                <Route path="notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="reset-password" element={<ResetPasswordPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="About" element={<Navigate to="/about" replace />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="Contact" element={<Navigate to="/contact" replace />} />
                <Route path="faq" element={<FAQPage />} />
                <Route path="FAQ" element={<Navigate to="/faq" replace />} />
                <Route path="privacy" element={<PrivacyPage />} />
                <Route path="Privacy" element={<Navigate to="/privacy" replace />} />
                <Route path="terms" element={<TermsPage />} />
                <Route path="Terms" element={<Navigate to="/terms" replace />} />
                <Route path="help" element={<HelpPage />} />
                <Route path="help/:slug" element={<HelpArticlePage />} />
                <Route path="Help" element={<Navigate to="/help" replace />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="Blog" element={<Navigate to="/blog" replace />} />
                <Route path="blog/:slug" element={<BlogPostPage />} />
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


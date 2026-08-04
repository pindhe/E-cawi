import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      nav: {
        home: 'Home', about: 'About', campaigns: 'Campaigns', contact: 'Contact',
        login: 'Login', register: 'Register', dashboard: 'Dashboard', admin: 'Admin',
        createCampaign: 'Start a Campaign', logout: 'Logout', search: 'Search campaigns...',
      },
      hero: {
        title: 'Together We Can Change Lives',
        subtitle: 'Somaliland\'s trusted crowdfunding platform. Support medical, education, emergency, and community causes.',
        cta: 'Explore Campaigns', create: 'Start Fundraising',
      },
      campaign: {
        raised: 'Raised', goal: 'Goal', donors: 'Donors', daysLeft: 'days left',
        donate: 'Donate', share: 'Share', favorite: 'Save', verified: 'Verified',
        emergency: 'Emergency', featured: 'Featured', report: 'Report',
      },
      sections: {
        featured: 'Featured Campaigns', trending: 'Trending Now', newest: 'Newest Campaigns',
        verified: 'Verified Campaigns', emergency: 'Emergency Campaigns', categories: 'Browse by Category',
      },
      donate: {
        title: 'Make a Donation', amount: 'Donation Amount', custom: 'Custom Amount',
        payment: 'Payment Method', anonymous: 'Donate Anonymously', message: 'Leave a Message',
        summary: 'Donation Summary', confirm: 'Confirm Donation', receipt: 'Receipt',
      },
      auth: {
        login: 'Sign In', register: 'Create Account', email: 'Email', password: 'Password',
        forgotPassword: 'Forgot Password?', resetPassword: 'Reset Password', noAccount: 'Don\'t have an account?',
        hasAccount: 'Already have an account?', firstName: 'First Name', lastName: 'Last Name',
        phone: 'Phone Number', confirmPassword: 'Confirm Password', googleLogin: 'Continue with Google',
      },
      dashboard: {
        profile: 'Profile', myCampaigns: 'My Campaigns', createCampaign: 'Create Campaign',
        donations: 'Donation History', saved: 'Saved Campaigns', notifications: 'Notifications',
        settings: 'Settings', receipts: 'Receipts',
      },
      footer: {
        quickLinks: 'Quick Links', newsletter: 'Newsletter', subscribe: 'Subscribe',
        emailPlaceholder: 'Enter your email', copyright: '© 2026 Caawi. All rights reserved.',
        faq: 'FAQ', privacy: 'Privacy Policy', terms: 'Terms of Service', help: 'Help Center', blog: 'Blog',
        description: 'Somaliland\'s trusted crowdfunding platform for medical, education, emergency, and community causes.',
        followUs: 'Follow Us', newsletterDesc: 'Get updates on new campaigns, success stories, and community impact.',
        subscribeSuccess: 'Subscribed to newsletter!', paymentMethods: 'Secure Payment Methods',
        categories: {
          medical: 'Medical', education: 'Education', emergency: 'Emergency', verified: 'Verified Campaigns',
        },
      },
      common: {
        loading: 'Loading...', error: 'Something went wrong', save: 'Save', cancel: 'Cancel',
        submit: 'Submit', edit: 'Edit', delete: 'Delete', back: 'Back', viewAll: 'View All',
      },
    },
  },
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en'],
    interpolation: { escapeValue: false },
  })

export default i18n

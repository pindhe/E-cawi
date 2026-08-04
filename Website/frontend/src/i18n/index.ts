import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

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
      },
      common: {
        loading: 'Loading...', error: 'Something went wrong', save: 'Save', cancel: 'Cancel',
        submit: 'Submit', edit: 'Edit', delete: 'Delete', back: 'Back', viewAll: 'View All',
      },
    },
  },
  so: {
    translation: {
      nav: {
        home: 'Bogga Hore', about: 'Nagu Saabsan', campaigns: 'Ololaayaasha', contact: 'Nala Soo Xiriir',
        login: 'Gal', register: 'Is Diiwaangeli', dashboard: 'Dashboard-ka', admin: 'Maamulka',
        createCampaign: 'Bilow Olol', logout: 'Ka Bax', search: 'Raadi ololaayaal...',
      },
      hero: {
        title: 'Wadajir Waxaan Badeli Karnaa Nolosha',
        subtitle: 'Madal la isku halayn karo oo Somaliland ah. Taageero caafimaad, waxbarasho, degdeg, iyo mashaariic bulsho.',
        cta: 'Baadh Ololaayaasha', create: 'Bilow Ururinta',
      },
      campaign: {
        raised: 'La Ururiyay', goal: 'Hadaf', donors: 'Deeq-bixiyeyaal', daysLeft: 'maalmood ayaa hadhay',
        donate: 'Deeq Bixi', share: 'Wadaag', favorite: 'Kaydi', verified: 'La Xaqiijiyay',
        emergency: 'Degdeg', featured: 'La Soo Bandhigay', report: 'Sheeg',
      },
      sections: {
        featured: 'Ololaha La Soo Bandhigay', trending: 'Kuwa Caanka ah', newest: 'Ololaha Cusub',
        verified: 'Ololaha La Xaqiijiyay', emergency: 'Ololaha Degdegga ah', categories: 'Baadh Qaybaha',
      },
      donate: {
        title: 'Deeq Bixi', amount: 'Qadarka Deeqda', custom: 'Qadar Gaar ah',
        payment: 'Habka Lacag Bixinta', anonymous: 'Deeq Bixi si Qarsoodi ah', message: 'Farriin U Dir',
        summary: 'Koobitaanka Deeqda', confirm: 'Xaqiiji Deeqda', receipt: 'Rasiidka',
      },
      auth: {
        login: 'Gal', register: 'Samee Akoon', email: 'Iimaylka', password: 'Furaha Sirta ah',
        forgotPassword: 'Furaha Sirta ah Ma Ilowday?', resetPassword: 'Dib u Deji Furaha', noAccount: 'Akoon ma lihid?',
        hasAccount: 'Akoon horey u leedahay?', firstName: 'Magaca Koowaad', lastName: 'Magaca Aabaha',
        phone: 'Lambarka Taleefanka', confirmPassword: 'Xaqiiji Furaha', googleLogin: 'Ku Sii Wad Google',
      },
      dashboard: {
        profile: 'Profile-ka', myCampaigns: 'Ololahayga', createCampaign: 'Abuur Olol',
        donations: 'Taariikhda Deeqaha', saved: 'Ololaha La Kaydiyay', notifications: 'Ogeysiisyada',
        settings: 'Dejinta', receipts: 'Rasiidyada',
      },
      footer: {
        quickLinks: 'Xiriirinta Degdegga ah', newsletter: 'Wargeyska', subscribe: 'Is Diiwaangeli',
        emailPlaceholder: 'Geli iimaylkaaga', copyright: '© 2026 Caawi. Xuquuqda oo dhan waa la ilaaliyay.',
        faq: 'Su\'aalaha', privacy: 'Siyaasadda Asturnaanta', terms: 'Shuruudaha', help: 'Xarunta Caawinta', blog: 'Blog',
      },
      common: {
        loading: 'Waa la soo rarayaa...', error: 'Wax baa khaldamay', save: 'Kaydi', cancel: 'Jooji',
        submit: 'Gudbi', edit: 'Wax ka beddel', delete: 'Tirtir', back: 'Dib u noqo', viewAll: 'Arag Dhammaan',
      },
    },
  },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

export default i18n

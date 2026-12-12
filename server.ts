import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import multer from 'multer'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {
  completePaymentByReference,
  createCompletedOrPendingCheckout,
  daysFromToday,
  serializeCampaign,
  serializeDonation,
  serializePayment,
  serializeUser,
  store,
  type StoredCampaign,
  type StoredUser,
} from './server/store.js'

const PORT = Number(process.env.PORT || 3000)
const HOST = '0.0.0.0'
const JWT_SECRET = process.env.JWT_SECRET || process.env.SECRET_KEY || 'e-cawi-dev-secret-key'
const UPLOAD_DIR = '/tmp/e-cawi-uploads'
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '')
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`)
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
})

interface AuthedRequest extends Request {
  user?: StoredUser
}

function issueTokens(user: StoredUser) {
  const access = jwt.sign({ sub: user.id, role: user.role, type: 'access' }, JWT_SECRET, { expiresIn: '2h' })
  const refresh = jwt.sign({ sub: user.id, type: 'refresh' }, JWT_SECRET, { expiresIn: '7d' })
  return { access, refresh }
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    try {
      const payload = jwt.verify(token, JWT_SECRET) as { sub?: number }
      if (payload?.sub) {
        const user = store.users.find(u => u.id === Number(payload.sub))
        if (user && user.status !== 'banned') {
          req.user = user
        }
      }
    } catch {
      // ignore invalid token on optional auth routes
    }
  }
  next()
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ detail: 'Authentication credentials were not provided.' })
    return
  }
  next()
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ detail: 'Authentication credentials were not provided.' })
    return
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ detail: 'Admin privileges required.' })
    return
  }
  next()
}

function paginate<T>(items: T[], req: Request, defaultSize = 12) {
  const page = Math.max(1, Number(req.query.page || 1))
  const pageSize = Math.max(1, Math.min(500, Number(req.query.page_size || defaultSize)))
  const start = (page - 1) * pageSize
  const results = items.slice(start, start + pageSize)
  return {
    count: items.length,
    next: start + pageSize < items.length ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results,
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function buildMinimalPdf(lines: string[]): Buffer {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  const contentLines = [
    'BT',
    '/F1 16 Tf',
    '50 750 Td',
    `(${esc(lines[0] || 'E-cawi Report')}) Tj`,
    '/F1 11 Tf',
    '0 -26 Td',
  ]
  for (const line of lines.slice(1, 35)) {
    contentLines.push(`(${esc(line)}) Tj`, '0 -18 Td')
  }
  contentLines.push('ET')
  const stream = contentLines.join('\n')
  const objs = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += `${obj}\n`
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8')
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  return Buffer.from(pdf, 'utf8')
}

async function startServer() {
  const app = express()
  app.use(cors())
  app.use(express.json({ limit: '5mb' }))
  app.use(express.urlencoded({ extended: true }))
  app.use(attachUser)
  app.use('/media', express.static(UPLOAD_DIR))

  // --- AUTH ---
  app.post('/api/auth/login/', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const user = store.users.find(u => u.email.toLowerCase() === email)
    if (!user || !user.passwordHash || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(401).json({ detail: 'Invalid email or password' })
      return
    }
    if (user.status === 'banned') {
      res.status(403).json({ detail: 'Account banned.' })
      return
    }
    res.json({ user: serializeUser(user), tokens: issueTokens(user) })
  })

  app.post('/api/auth/register/', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const passwordConfirm = String(req.body?.password_confirm || '')
    const first_name = String(req.body?.first_name || '').trim()
    const last_name = String(req.body?.last_name || '').trim()
    const phone = String(req.body?.phone || '').trim()

    if (!email || !password) {
      res.status(400).json({ detail: 'Email and password are required.' })
      return
    }
    if (password !== passwordConfirm) {
      res.status(400).json({ password_confirm: ['Passwords do not match.'] })
      return
    }
    if (store.users.some(u => u.email.toLowerCase() === email)) {
      res.status(400).json({ email: ['A user with that email already exists.'] })
      return
    }

    const now = new Date().toISOString()
    const newUser: StoredUser = {
      id: store.nextUserId++,
      email,
      username: email.split('@')[0],
      passwordHash: bcrypt.hashSync(password, 10),
      first_name,
      last_name,
      phone,
      role: 'user',
      status: 'active',
      is_verified: false,
      email_verified: false,
      sms_notifications: true,
      email_notifications: true,
      has_password: true,
      created_at: now,
      updated_at: now,
    }
    store.users.push(newUser)
    res.status(201).json({
      user: serializeUser(newUser),
      tokens: issueTokens(newUser),
      message: 'Registration successful.',
    })
  })

  app.post('/api/auth/google/', (req, res) => {
    const google_id = String(req.body?.google_id || '')
    const email = String(req.body?.email || '').trim().toLowerCase()
    if (!google_id || !email) {
      res.status(400).json({ detail: 'google_id and email are required.' })
      return
    }
    let user = store.users.find(u => u.google_id === google_id) || store.users.find(u => u.email.toLowerCase() === email)
    let is_new = false
    if (!user) {
      const now = new Date().toISOString()
      user = {
        id: store.nextUserId++,
        email,
        username: email.split('@')[0],
        passwordHash: '',
        first_name: String(req.body?.first_name || ''),
        last_name: String(req.body?.last_name || ''),
        role: 'user',
        status: 'active',
        is_verified: true,
        email_verified: true,
        google_id,
        sms_notifications: true,
        email_notifications: true,
        has_password: false,
        created_at: now,
        updated_at: now,
      }
      store.users.push(user)
      is_new = true
    } else {
      user.google_id = google_id
      user.email_verified = true
    }
    res.json({ user: serializeUser(user), tokens: issueTokens(user), is_new })
  })

  const handleRefresh = (req: Request, res: Response) => {
    const refresh = String(req.body?.refresh || '')
    try {
      const payload = jwt.verify(refresh, JWT_SECRET) as { sub?: number }
      const user = store.users.find(u => u.id === Number(payload.sub))
      if (!user) {
        res.status(401).json({ detail: 'Invalid token.' })
        return
      }
      res.json(issueTokens(user))
    } catch {
      res.status(401).json({ detail: 'Token is invalid or expired.' })
    }
  }
  app.post('/api/auth/refresh/', handleRefresh)
  app.post('/api/auth/token/refresh/', handleRefresh)

  app.post('/api/auth/logout/', (_req, res) => {
    res.json({ message: 'Logged out' })
  })

  const getMeHandler = (req: AuthedRequest, res: Response) => {
    res.json(serializeUser(req.user!))
  }
  const updateMeHandler = (req: AuthedRequest, res: Response) => {
    const user = req.user!
    const allowed = [
      'first_name', 'last_name', 'phone', 'bio', 'city',
      'zaad_number', 'edahab_number', 'bank_account',
      'sms_notifications', 'email_notifications', 'avatar',
    ] as const
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        ;(user as unknown as Record<string, unknown>)[key] = req.body[key]
      }
    }
    user.updated_at = new Date().toISOString()
    res.json(serializeUser(user))
  }
  app.get('/api/auth/me/', requireAuth, getMeHandler)
  app.patch('/api/auth/me/', requireAuth, updateMeHandler)
  app.get('/api/auth/profile/', requireAuth, getMeHandler)
  app.patch('/api/auth/profile/', requireAuth, updateMeHandler)

  app.post('/api/auth/change-password/', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!
    const oldPassword = String(req.body?.old_password || '')
    const newPassword = String(req.body?.new_password || '')
    if (!user.passwordHash || !bcrypt.compareSync(oldPassword, user.passwordHash)) {
      res.status(400).json({ detail: 'Incorrect current password.' })
      return
    }
    if (newPassword.length < 6) {
      res.status(400).json({ detail: 'Password must be at least 6 characters.' })
      return
    }
    user.passwordHash = bcrypt.hashSync(newPassword, 10)
    user.has_password = true
    res.json({ message: 'Password changed successfully.' })
  })

  const forgotPasswordHandler = (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const user = store.users.find(u => u.email.toLowerCase() === email)
    if (user) {
      const code = String(Math.floor(100000 + Math.random() * 900000))
      store.passwordResetTokens.set(code, { email, expires_at: Date.now() + 15 * 60 * 1000 })
    }
    res.json({ message: 'If the email exists, a reset code has been sent.' })
  }
  app.post('/api/auth/forgot-password/', forgotPasswordHandler)
  app.post('/api/auth/password-reset/', forgotPasswordHandler)

  const resetPasswordHandler = (req: Request, res: Response) => {
    const token = String(req.body?.token || req.body?.code || '')
    const password = String(req.body?.password || req.body?.new_password || '')
    const entry = store.passwordResetTokens.get(token)
    if (!entry || entry.expires_at < Date.now()) {
      res.status(400).json({ detail: 'Invalid or expired code.' })
      return
    }
    const user = store.users.find(u => u.email.toLowerCase() === entry.email)
    if (!user) {
      res.status(400).json({ detail: 'User not found.' })
      return
    }
    user.passwordHash = bcrypt.hashSync(password, 10)
    user.has_password = true
    store.passwordResetTokens.delete(token)
    res.json({ message: 'Password reset successful.' })
  }
  app.post('/api/auth/reset-password/', resetPasswordHandler)
  app.post('/api/auth/password-reset/confirm/', resetPasswordHandler)

  app.post('/api/auth/verify-email/', requireAuth, (req: AuthedRequest, res) => {
    req.user!.email_verified = true
    res.json({ message: 'Email verified successfully.' })
  })
  app.post('/api/auth/resend-otp/', requireAuth, (_req, res) => {
    res.json({ message: 'Verification code sent.' })
  })
  app.post('/api/auth/newsletter/', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    if (!email) {
      res.status(400).json({ detail: 'Email required.' })
      return
    }
    store.newsletterEmails.add(email)
    res.json({ message: 'Subscribed successfully.' })
  })

  // --- CAMPAIGNS ---
  app.get('/api/campaigns/categories/', (_req, res) => {
    res.json(store.categories.filter(c => c.is_active))
  })

  app.get('/api/campaigns/stats/', (_req, res) => {
    const approved = store.campaigns.filter(c => c.status === 'approved')
    const total_raised = approved.reduce((sum, c) => sum + c.raised_amount, 0)
    const total_donors = approved.reduce((sum, c) => sum + c.donor_count, 0)
    const total_cities = new Set(approved.map(c => c.city).filter(Boolean)).size
    res.json({
      total_campaigns: approved.length,
      total_raised,
      total_donors,
      total_cities,
      total_categories: store.categories.filter(c => c.is_active).length,
    })
  })

  app.get('/api/campaigns/my_campaigns/', requireAuth, (req: AuthedRequest, res) => {
    const mine = store.campaigns
      .filter(c => c.owner_id === req.user!.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(c => serializeCampaign(c, req.user!.id))
    res.json(paginate(mine, req))
  })

  app.get('/api/campaigns/favorites/', requireAuth, (req: AuthedRequest, res) => {
    const favs = store.campaigns
      .filter(c => c.status === 'approved' && store.favorites.has(`${req.user!.id}:${c.id}`))
      .map(c => serializeCampaign(c, req.user!.id))
    res.json(paginate(favs, req))
  })

  app.get('/api/campaigns/search/', (req: AuthedRequest, res) => {
    const q = String(req.query.q || '').trim().toLowerCase()
    const matches = store.campaigns
      .filter(c => c.status === 'approved')
      .filter(c =>
        !q
        || c.title.toLowerCase().includes(q)
        || c.description.toLowerCase().includes(q)
        || c.city.toLowerCase().includes(q),
      )
      .slice(0, 20)
      .map(c => serializeCampaign(c, req.user?.id))
    res.json(matches)
  })

  app.get('/api/campaigns/locations/', (_req, res) => {
    const approved = store.campaigns.filter(c => c.status === 'approved')
    const counts = new Map<string, number>()
    for (const c of approved) {
      const cityName = (c.city || c.location || '').trim()
      if (!cityName) continue
      counts.set(cityName, (counts.get(cityName) ?? 0) + 1)
    }
    const locations = [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    res.json(locations)
  })

  app.get('/api/campaigns/', (req: AuthedRequest, res) => {
    let list = store.campaigns.filter(c => c.status === 'approved')
    const {
      search,
      category,
      city,
      location,
      funding_status,
      verified,
      emergency,
      featured,
      section,
      ordering,
    } = req.query

    if (search) {
      const q = String(search).trim().toLowerCase()
      list = list.filter(c =>
        c.title.toLowerCase().includes(q)
        || c.description.toLowerCase().includes(q)
        || c.story.toLowerCase().includes(q)
        || c.city.toLowerCase().includes(q)
        || c.location.toLowerCase().includes(q),
      )
    }
    if (category) {
      const cat = store.categories.find(ct => ct.slug === String(category) || String(ct.id) === String(category))
      if (cat) list = list.filter(c => c.category_id === cat.id)
      else list = []
    }
    const locFilter = String(location || city || '').trim().toLowerCase()
    if (locFilter) {
      list = list.filter(
        c => c.city.toLowerCase().includes(locFilter) || c.location.toLowerCase().includes(locFilter),
      )
    }
    if (funding_status) {
      const statusFilter = String(funding_status)
      list = list.filter(c => {
        const pct = c.goal_amount > 0 ? (c.raised_amount / c.goal_amount) * 100 : 0
        if (statusFilter === 'funded') return c.raised_amount >= c.goal_amount
        if (statusFilter === 'almost_funded') return pct >= 75 && c.raised_amount < c.goal_amount
        if (statusFilter === 'over_50') return pct >= 50 && c.raised_amount < c.goal_amount
        if (statusFilter === 'early') return pct < 50
        if (statusFilter === 'in_progress') return c.raised_amount < c.goal_amount
        return true
      })
    }
    if (verified === 'true') list = list.filter(c => c.is_verified)
    if (emergency === 'true') list = list.filter(c => c.is_emergency)
    if (featured === 'true') list = list.filter(c => c.is_featured)

    if (section === 'featured') list = list.filter(c => c.is_featured)
    else if (section === 'verified') list = list.filter(c => c.is_verified)
    else if (section === 'emergency') list = list.filter(c => c.is_emergency)

    const sortKey = String(ordering || (section === 'trending' ? '-donor_count' : '-created_at'))
    list = [...list].sort((a, b) => {
      if (sortKey === '-donor_count') return b.donor_count - a.donor_count || b.raised_amount - a.raised_amount
      if (sortKey === '-raised_amount') return b.raised_amount - a.raised_amount
      if (sortKey === '-progress_percentage') {
        const pctA = a.goal_amount > 0 ? a.raised_amount / a.goal_amount : 0
        const pctB = b.goal_amount > 0 ? b.raised_amount / b.goal_amount : 0
        return pctB - pctA || b.raised_amount - a.raised_amount
      }
      if (sortKey === '-goal_amount') return b.goal_amount - a.goal_amount
      if (sortKey === 'goal_amount') return a.goal_amount - b.goal_amount
      if (sortKey === 'deadline') return a.deadline.localeCompare(b.deadline)
      if (sortKey === 'created_at') return a.created_at.localeCompare(b.created_at)
      return b.created_at.localeCompare(a.created_at)
    })

    res.json(paginate(list.map(c => serializeCampaign(c, req.user?.id)), req, 12))
  })

  const createUploadFields = upload.fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'national_id', maxCount: 1 },
    { name: 'hospital_letter', maxCount: 1 },
  ])

  app.post('/api/campaigns/', requireAuth, createUploadFields, (req: AuthedRequest, res) => {
    const files = (req.files as Record<string, Express.Multer.File[]> | undefined) || {}
    const title = String(req.body?.title || '').trim()
    if (!title) {
      res.status(400).json({ detail: 'Title is required.' })
      return
    }
    const baseSlug = slugify(title).slice(0, 50) || `campaign-${store.nextCampaignId}`
    let slug = baseSlug
    let suffix = 1
    while (store.campaigns.some(c => c.slug === slug)) {
      slug = `${baseSlug}-${suffix++}`
    }
    const now = new Date().toISOString()
    const newCampaign: StoredCampaign = {
      id: store.nextCampaignId++,
      title,
      slug,
      description: String(req.body?.description || ''),
      story: String(req.body?.story || ''),
      goal_amount: Number(req.body?.goal_amount || 1000),
      raised_amount: 0,
      deadline: String(req.body?.deadline || daysFromToday(30)),
      location: String(req.body?.location || ''),
      city: String(req.body?.city || ''),
      cover_image: files.cover_image?.[0] ? `/media/${files.cover_image[0].filename}` : undefined,
      national_id: files.national_id?.[0] ? `/media/${files.national_id[0].filename}` : undefined,
      hospital_letter: files.hospital_letter?.[0] ? `/media/${files.hospital_letter[0].filename}` : undefined,
      category_id: Number(req.body?.category || 1),
      owner_id: req.user!.id,
      status: 'pending',
      is_verified: false,
      is_emergency: req.body?.is_emergency === 'true' || req.body?.is_emergency === true,
      is_featured: false,
      donor_count: 0,
      phone_number: String(req.body?.phone_number || ''),
      zaad_number: String(req.body?.zaad_number || ''),
      edahab_number: String(req.body?.edahab_number || ''),
      bank_account: String(req.body?.bank_account || ''),
      view_count: 0,
      created_at: now,
      updated_at: now,
      gallery: [],
      documents: [],
      updates: [],
      comments: [],
    }
    store.campaigns.unshift(newCampaign)

    for (const adminUser of store.users.filter(u => u.role === 'admin')) {
      store.notifications.unshift({
        id: store.nextNotificationId++,
        user_id: adminUser.id,
        title: 'New Campaign Pending Review',
        message: `"${newCampaign.title}" was submitted by ${req.user!.first_name || req.user!.email}.`,
        type: 'campaign',
        is_read: false,
        link: '/admin/campaigns?status=pending',
        created_at: now,
      })
    }

    res.status(201).json(serializeCampaign(newCampaign, req.user!.id, true))
  })

  app.get('/api/campaigns/:slug/', (req: AuthedRequest, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    const isAdmin = req.user?.role === 'admin'
    const isOwner = req.user?.id === campaign.owner_id
    if (campaign.status !== 'approved' && !isAdmin && !isOwner) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    campaign.view_count += 1
    res.json(serializeCampaign(campaign, req.user?.id, true))
  })

  app.patch('/api/campaigns/:slug/', requireAuth, (req: AuthedRequest, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    if (campaign.owner_id !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ detail: 'Not authorized.' })
      return
    }
    const editable = ['title', 'description', 'story', 'goal_amount', 'deadline', 'location', 'city', 'is_emergency'] as const
    for (const key of editable) {
      if (req.body?.[key] !== undefined) {
        ;(campaign as unknown as Record<string, unknown>)[key] = key === 'goal_amount' ? Number(req.body[key]) : req.body[key]
      }
    }
    if (req.body?.category !== undefined) campaign.category_id = Number(req.body.category)
    campaign.updated_at = new Date().toISOString()
    res.json(serializeCampaign(campaign, req.user!.id, true))
  })

  app.delete('/api/campaigns/:slug/', requireAuth, (req: AuthedRequest, res) => {
    const idx = store.campaigns.findIndex(c => c.slug === req.params.slug)
    if (idx === -1) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    const campaign = store.campaigns[idx]
    if (campaign.owner_id !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ detail: 'Not authorized.' })
      return
    }
    store.campaigns.splice(idx, 1)
    res.status(204).send()
  })

  app.post('/api/campaigns/:slug/favorite/', requireAuth, (req: AuthedRequest, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    const key = `${req.user!.id}:${campaign.id}`
    if (store.favorites.has(key)) {
      store.favorites.delete(key)
      res.json({ favorited: false })
    } else {
      store.favorites.add(key)
      res.json({ favorited: true })
    }
  })

  app.post('/api/campaigns/:slug/comment/', requireAuth, (req: AuthedRequest, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    const content = String(req.body?.content || '').trim()
    if (!content) {
      res.status(400).json({ detail: 'Comment content is required.' })
      return
    }
    const comment = {
      id: store.nextCommentId++,
      user_id: req.user!.id,
      content,
      created_at: new Date().toISOString(),
    }
    campaign.comments.unshift(comment)
    res.status(201).json({
      id: comment.id,
      user: {
        id: req.user!.id,
        full_name: `${req.user!.first_name} ${req.user!.last_name}`.trim() || req.user!.email,
        avatar: req.user!.avatar,
        city: req.user!.city,
        is_verified: req.user!.is_verified,
      },
      content: comment.content,
      created_at: comment.created_at,
    })
  })

  app.post('/api/campaigns/:slug/report/', requireAuth, (req: AuthedRequest, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    store.reports.push({
      id: store.nextReportId++,
      campaign_id: campaign.id,
      reporter_id: req.user!.id,
      reason: String(req.body?.reason || ''),
      is_resolved: false,
      created_at: new Date().toISOString(),
    })
    res.status(201).json({ message: 'Report submitted.' })
  })

  app.post('/api/campaigns/:slug/approve/', requireAdmin, (req, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    campaign.status = 'approved'
    campaign.is_verified = true
    campaign.updated_at = new Date().toISOString()
    res.json({ message: 'Campaign approved.' })
  })

  app.post('/api/campaigns/:slug/reject/', requireAdmin, (req, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    campaign.status = 'rejected'
    campaign.rejection_reason = String(req.body?.reason || '')
    campaign.updated_at = new Date().toISOString()
    res.json({ message: 'Campaign rejected.' })
  })

  app.post('/api/campaigns/:slug/set-status/', requireAdmin, (req, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    const statusValue = String(req.body?.status || '') as StoredCampaign['status']
    if (!['pending', 'approved', 'rejected', 'closed'].includes(statusValue)) {
      res.status(400).json({ detail: 'Invalid status.' })
      return
    }
    campaign.status = statusValue
    if (statusValue === 'approved') campaign.is_verified = true
    campaign.rejection_reason = statusValue === 'rejected' ? String(req.body?.reason || '') : ''
    campaign.updated_at = new Date().toISOString()
    res.json({ message: 'Status updated.', status: campaign.status })
  })

  app.post('/api/campaigns/:slug/add_update/', requireAuth, (req: AuthedRequest, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.status(404).json({ detail: 'Campaign not found.' })
      return
    }
    const update = {
      id: store.nextUpdateId++,
      title: String(req.body?.title || 'Update'),
      content: String(req.body?.content || ''),
      created_at: new Date().toISOString(),
    }
    campaign.updates.unshift(update)
    res.status(201).json(update)
  })

  // --- DONATIONS ---
  app.post('/api/donations/', (req: AuthedRequest, res) => {
    try {
      const campaignId = Number(req.body?.campaign_id)
      const amount = Number(req.body?.amount)
      const provider = String(req.body?.payment_method || 'zaad') as 'stripe' | 'zaad' | 'edahab' | 'bank'
      if (!campaignId || !amount || amount <= 0) {
        res.status(400).json({ detail: 'Valid campaign_id and amount are required.' })
        return
      }
      const customerName = String(
        req.body?.customer_name || (req.user ? `${req.user.first_name} ${req.user.last_name}`.trim() : 'Guest Donor'),
      )
      const customerEmail = String(req.body?.customer_email || req.user?.email || 'guest@e-cawi.so')
      const customerPhone = String(req.body?.customer_phone || '')
      const isBank = provider === 'bank'

      const { donation, payment } = createCompletedOrPendingCheckout({
        campaignId,
        amount,
        provider,
        customerName,
        customerEmail,
        customerPhone,
        isAnonymous: Boolean(req.body?.is_anonymous),
        message: String(req.body?.message || ''),
        transferReference: String(req.body?.transfer_reference || ''),
        userId: req.user?.id,
        markPaidImmediately: isBank,
      })

      res.status(201).json({
        ...serializeDonation(donation),
        payment: {
          payment_id: payment.id,
          reference: payment.reference,
          donation_id: donation.id,
          transaction_id: payment.transaction_id,
          status: payment.status,
          requires_action: !isBank,
          message: isBank
            ? 'Bank transfer recorded. Thank you for your contribution!'
            : 'Approve the payment prompt on your phone.',
        },
      })
    } catch (err) {
      res.status(400).json({ detail: err instanceof Error ? err.message : 'Donation failed' })
    }
  })

  app.get('/api/donations/history/', requireAuth, (req: AuthedRequest, res) => {
    const mine = store.donations
      .filter(d => d.donor_id === req.user!.id && d.status === 'completed')
      .map(serializeDonation)
    res.json(paginate(mine, req))
  })

  app.get('/api/donations/campaign/:slug/', (req, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.json([])
      return
    }
    const limit = Math.max(1, Math.min(100, Number(req.query.limit || 50)))
    const list = store.donations
      .filter(d => d.campaign_id === campaign.id && d.status === 'completed')
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit)
      .map(serializeDonation)
    res.json(list)
  })

  app.get('/api/donations/campaign/:slug/top-donors/', (req, res) => {
    const campaign = store.campaigns.find(c => c.slug === req.params.slug)
    if (!campaign) {
      res.json([])
      return
    }
    const totals = new Map<string, { name: string; avatar: string | null; total: number }>()
    for (const d of store.donations.filter(x => x.campaign_id === campaign.id && x.status === 'completed' && !x.is_anonymous)) {
      const prev = totals.get(d.donor_name) ?? { name: d.donor_name, avatar: null, total: 0 }
      prev.total += d.amount
      totals.set(d.donor_name, prev)
    }
    res.json([...totals.values()].sort((a, b) => b.total - a.total).slice(0, 10))
  })

  app.get('/api/donations/receipt/:receipt_number/', requireAuth, (req: AuthedRequest, res) => {
    const donation = store.donations.find(d => d.receipt_number === req.params.receipt_number)
    if (!donation) {
      res.status(404).json({ detail: 'Receipt not found.' })
      return
    }
    res.json(serializeDonation(donation))
  })

  app.get('/api/donations/receipt/:receipt_number/download/', (req, res) => {
    const donation = store.donations.find(
      d => d.receipt_number === req.params.receipt_number || d.id === req.params.receipt_number,
    )
    if (!donation) {
      res.status(404).json({ detail: 'Receipt not found.' })
      return
    }
    const campaign = store.campaigns.find(c => c.id === donation.campaign_id)
    const pdf = buildMinimalPdf([
      'E-cawi Donation Receipt',
      `Receipt Number: ${donation.receipt_number}`,
      `Campaign: ${campaign?.title ?? 'Campaign'}`,
      `Donor: ${donation.is_anonymous ? 'Anonymous' : donation.donor_name}`,
      `Amount Paid: $${donation.amount.toFixed(2)} USD`,
      `Payment Method: ${donation.payment_method.toUpperCase()}`,
      `Status: ${donation.status.toUpperCase()}`,
      `Date: ${donation.created_at.slice(0, 10)}`,
      'Thank you for supporting communities across East Africa.',
    ])
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename=e-cawi-receipt-${donation.receipt_number}.pdf`)
    res.send(pdf)
  })

  // --- PAYMENTS ---
  app.post('/api/payments/mobile/validate/', (req, res) => {
    const provider = String(req.body?.provider || '')
    const rawPhone = String(req.body?.phone || '')
    if (provider !== 'zaad' && provider !== 'edahab') {
      res.status(400).json({ valid: false, message: 'Invalid provider' })
      return
    }
    let digits = rawPhone.replace(/\D/g, '')
    if (digits.startsWith('252')) digits = digits.slice(3)
    if (digits.startsWith('0')) digits = digits.slice(1)

    if (!digits) {
      res.status(400).json({ valid: false, message: 'Enter your mobile number' })
      return
    }
    if (digits.length < 9) {
      res.status(400).json({ valid: false, message: 'Number is too short' })
      return
    }
    if (!/^63[0-9]{7,8}$/.test(digits)) {
      res.status(400).json({ valid: false, message: 'Invalid number. Use East Africa format e.g. 63 456 7890' })
      return
    }
    if (digits.endsWith('0')) {
      res.status(400).json({ valid: false, message: `This number is not registered with ${provider.toUpperCase()}` })
      return
    }

    const sessionId = crypto.randomBytes(16).toString('hex')
    store.walletSessions.set(sessionId, {
      provider,
      phone: digits,
      pin_verified: false,
      otp_verified: false,
      otp: null,
      pin_attempts: 0,
      otp_attempts: 0,
      expires_at: Date.now() + 10 * 60 * 1000,
    })

    const masked = `63 **** ${digits.slice(-3)}`
    res.json({
      valid: true,
      session_id: sessionId,
      phone: digits,
      masked_phone: masked,
      message: `${provider.toUpperCase()} number verified`,
    })
  })

  app.post('/api/payments/mobile/verify-pin/', (req, res) => {
    const sessionId = String(req.body?.session_id || '')
    const pin = String(req.body?.pin || '')
    const session = store.walletSessions.get(sessionId)
    if (!session || session.expires_at < Date.now()) {
      res.status(400).json({ valid: false, message: 'Session expired. Please enter your number again.' })
      return
    }
    session.pin_attempts += 1
    if (session.pin_attempts > 5) {
      store.walletSessions.delete(sessionId)
      res.status(400).json({ valid: false, message: 'Too many attempts. Please try again.' })
      return
    }
    if (!/^\d{4}$/.test(pin)) {
      res.status(400).json({ valid: false, message: 'PIN must be 4 digits' })
      return
    }
    if (pin !== '0000') {
      res.status(400).json({ valid: false, message: 'Incorrect PIN. Demo PIN is 0000.' })
      return
    }

    const otp = '000000'
    session.pin_verified = true
    session.otp = otp
    const masked = `63 **** ${session.phone.slice(-3)}`
    res.json({
      valid: true,
      otp_sent: true,
      masked_phone: masked,
      message: `Verification code sent to ${masked}`,
      dev_otp: otp,
    })
  })

  app.post('/api/payments/mobile/resend-otp/', (req, res) => {
    const sessionId = String(req.body?.session_id || '')
    const session = store.walletSessions.get(sessionId)
    if (!session || session.expires_at < Date.now()) {
      res.status(400).json({ valid: false, message: 'Session expired. Please enter your number again.' })
      return
    }
    if (!session.pin_verified) {
      res.status(400).json({ valid: false, message: 'Verify PIN first.' })
      return
    }
    session.otp = '000000'
    const masked = `63 **** ${session.phone.slice(-3)}`
    res.json({
      valid: true,
      message: `New code sent to ${masked}`,
      dev_otp: session.otp,
    })
  })

  app.post('/api/payments/mobile/verify-otp/', (req: AuthedRequest, res) => {
    const sessionId = String(req.body?.session_id || '')
    const otp = String(req.body?.otp || '')
    const session = store.walletSessions.get(sessionId)
    if (!session || session.expires_at < Date.now()) {
      res.status(400).json({ success: false, message: 'Session expired. Please start again.' })
      return
    }
    if (!session.pin_verified) {
      res.status(400).json({ success: false, message: 'PIN verification required first.' })
      return
    }
    session.otp_attempts += 1
    if (session.otp_attempts > 5) {
      store.walletSessions.delete(sessionId)
      res.status(400).json({ success: false, message: 'Too many OTP attempts. Please try again.' })
      return
    }
    if (otp !== session.otp) {
      res.status(400).json({ success: false, message: 'Invalid verification code (demo code is 000000)' })
      return
    }

    store.walletSessions.delete(sessionId)
    try {
      const { donation, payment } = createCompletedOrPendingCheckout({
        campaignId: Number(req.body?.campaign_id),
        amount: Number(req.body?.amount),
        provider: session.provider,
        customerName: String(req.body?.customer_name || 'Donor'),
        customerEmail: String(req.body?.customer_email || 'guest@e-cawi.so'),
        customerPhone: session.phone,
        isAnonymous: Boolean(req.body?.is_anonymous),
        message: String(req.body?.message || ''),
        userId: req.user?.id,
        markPaidImmediately: true,
      })

      res.json({
        success: true,
        message: 'Payment successful!',
        reference: payment.reference,
        payment_id: payment.id,
        donation_id: donation.id,
        receipt_number: donation.receipt_number,
        status: 'paid',
      })
    } catch (err) {
      res.status(400).json({ success: false, message: err instanceof Error ? err.message : 'Payment failed' })
    }
  })

  app.post('/api/payments/create/', (req: AuthedRequest, res) => {
    try {
      const provider = String(req.body?.provider || 'stripe') as 'stripe' | 'zaad' | 'edahab' | 'bank'
      const { donation, payment } = createCompletedOrPendingCheckout({
        campaignId: Number(req.body?.campaign_id),
        amount: Number(req.body?.amount),
        provider,
        customerName: String(req.body?.customer_name || 'Donor'),
        customerEmail: String(req.body?.customer_email || 'guest@e-cawi.so'),
        customerPhone: String(req.body?.customer_phone || ''),
        isAnonymous: Boolean(req.body?.is_anonymous),
        message: String(req.body?.message || ''),
        transferReference: String(req.body?.transfer_reference || ''),
        userId: req.user?.id,
        markPaidImmediately: false,
      })
      res.status(201).json({
        payment_id: payment.id,
        reference: payment.reference,
        donation_id: donation.id,
        transaction_id: payment.transaction_id,
        status: payment.status,
        requires_action: provider !== 'bank',
        message: provider === 'stripe' && !process.env.STRIPE_SECRET_KEY
          ? 'Stripe test key not configured. Add STRIPE_SECRET_KEY & VITE_STRIPE_PUBLISHABLE_KEY to enable live card checkout, or use ZAAD / eDahab / Bank Transfer.'
          : 'Checkout initiated',
        payment: serializePayment(payment),
      })
    } catch (err) {
      res.status(400).json({ detail: err instanceof Error ? err.message : 'Checkout failed' })
    }
  })

  app.post('/api/payments/verify/', (req, res) => {
    const payment = store.payments.find(
      p => (req.body?.payment_id && p.id === req.body.payment_id) || (req.body?.reference && p.reference === req.body.reference),
    )
    if (!payment) {
      res.status(404).json({ detail: 'Payment not found.' })
      return
    }
    res.json({
      status: payment.status,
      verified: payment.status === 'paid',
      payment: serializePayment(payment),
    })
  })

  app.post('/api/payments/sandbox/confirm/', (req, res) => {
    const reference = String(req.body?.reference || '')
    const payment = completePaymentByReference(reference)
    if (!payment) {
      res.status(404).json({ detail: 'Payment not found' })
      return
    }
    res.json({ status: 'paid', verified: true, payment: serializePayment(payment) })
  })

  app.get('/api/payments/history/', requireAuth, (req: AuthedRequest, res) => {
    const mine = store.payments.filter(p => p.user_id === req.user!.id).map(serializePayment)
    res.json(paginate(mine, req))
  })

  app.get('/api/payments/stripe/config/', (_req, res) => {
    res.json({
      publishable_key: process.env.STRIPE_PUBLISHABLE_KEY || process.env.VITE_STRIPE_PUBLISHABLE_KEY || '',
    })
  })

  // --- NOTIFICATIONS ---
  app.get('/api/notifications/', requireAuth, (req: AuthedRequest, res) => {
    const mine = store.notifications.filter(n => n.user_id === req.user!.id)
    res.json(paginate(mine, req, 50))
  })

  app.get('/api/notifications/unread-count/', requireAuth, (req: AuthedRequest, res) => {
    const count = store.notifications.filter(n => n.user_id === req.user!.id && !n.is_read).length
    res.json({ count })
  })

  app.post('/api/notifications/mark-read/', requireAuth, (req: AuthedRequest, res) => {
    for (const n of store.notifications) {
      if (n.user_id === req.user!.id) n.is_read = true
    }
    res.json({ message: 'Marked as read.' })
  })

  app.post('/api/notifications/:id/read/', requireAuth, (req: AuthedRequest, res) => {
    const id = Number(req.params.id)
    const notif = store.notifications.find(n => n.user_id === req.user!.id && n.id === id)
    if (notif) notif.is_read = true
    res.json({ message: 'Marked as read.' })
  })

  // --- CONTENT ---
  app.get('/api/content/settings/', (_req, res) => {
    res.json(store.content.settings)
  })
  app.get('/api/content/faq/', (_req, res) => {
    res.json(store.content.faq)
  })
  app.get('/api/content/help/', (_req, res) => {
    res.json(store.content.help.map(({ body: _b, ...summary }) => summary))
  })
  app.get('/api/content/help/:slug/', (req, res) => {
    const item = store.content.help.find(h => h.slug === req.params.slug)
    if (!item) {
      res.status(404).json({ detail: 'Not found.' })
      return
    }
    res.json(item)
  })
  app.get('/api/content/blog/', (req, res) => {
    const cat = String(req.query.category || '').trim().toLowerCase()
    let list = store.content.blog
    if (cat && cat !== 'all') {
      list = list.filter(p => p.category.toLowerCase() === cat)
    }
    res.json(list.map(({ content_paragraphs: _c, ...summary }) => summary))
  })
  app.get('/api/content/blog/:slug/', (req, res) => {
    const post = store.content.blog.find(p => p.slug === req.params.slug)
    if (!post) {
      res.status(404).json({ detail: 'Not found.' })
      return
    }
    res.json(post)
  })
  app.get('/api/content/legal/:page/', (req, res) => {
    const page = req.params.page
    if (page !== 'privacy' && page !== 'terms') {
      res.status(404).json({ detail: 'Not found.' })
      return
    }
    res.json(store.content.legal[page])
  })
  app.post('/api/content/contact/', (req, res) => {
    const name = String(req.body?.name || '').trim()
    const email = String(req.body?.email || '').trim()
    const subject = String(req.body?.subject || '').trim()
    const message = String(req.body?.message || '').trim()
    if (!name || !email || !message) {
      res.status(400).json({ detail: 'Name, email, and message are required.' })
      return
    }
    store.contactSubmissions.push({ name, email, subject, message, created_at: new Date().toISOString() })
    res.status(201).json({
      message: 'Thank you! Your message has been received. We will respond within 24 hours.',
    })
  })

  // --- ADMIN ---
  app.get('/api/admin/dashboard/', requireAdmin, (req: AuthedRequest, res) => {
    const completedDonations = store.donations.filter(d => d.status === 'completed')
    const paidPayments = store.payments.filter(p => p.status === 'paid')
    const total_raised = store.campaigns
      .filter(c => c.status === 'approved')
      .reduce((sum, c) => sum + c.raised_amount, 0)

    const now = new Date()
    const todayPrefix = now.toISOString().slice(0, 10)
    const monthPrefix = now.toISOString().slice(0, 7)
    const yearPrefix = now.toISOString().slice(0, 4)

    const providerTotals = new Map<string, { provider: string; total: number; count: number }>()
    for (const p of paidPayments) {
      const cur = providerTotals.get(p.provider) ?? { provider: p.provider, total: 0, count: 0 }
      cur.total += p.amount
      cur.count += 1
      providerTotals.set(p.provider, cur)
    }

    const monthlyMap = new Map<string, { month: string; total: number; count: number }>()
    for (const d of completedDonations) {
      const m = d.created_at.slice(0, 7)
      const cur = monthlyMap.get(m) ?? { month: m, total: 0, count: 0 }
      cur.total += d.amount
      cur.count += 1
      monthlyMap.set(m, cur)
    }

    res.json({
      total_users: store.users.length,
      verified_users: store.users.filter(u => u.is_verified).length,
      total_campaigns: store.campaigns.length,
      pending_campaigns: store.campaigns.filter(c => c.status === 'pending').length,
      approved_campaigns: store.campaigns.filter(c => c.status === 'approved').length,
      rejected_campaigns: store.campaigns.filter(c => c.status === 'rejected').length,
      total_donations: completedDonations.length,
      total_raised,
      total_reports: store.reports.filter(r => !r.is_resolved).length,
      today_revenue: paidPayments.filter(p => (p.paid_at || p.created_at).startsWith(todayPrefix)).reduce((s, p) => s + p.amount, 0),
      monthly_revenue: paidPayments.filter(p => (p.paid_at || p.created_at).startsWith(monthPrefix)).reduce((s, p) => s + p.amount, 0),
      yearly_revenue: paidPayments.filter(p => (p.paid_at || p.created_at).startsWith(yearPrefix)).reduce((s, p) => s + p.amount, 0),
      pending_payments: store.payments.filter(p => p.status === 'pending' || p.status === 'processing').length,
      completed_payments: paidPayments.length,
      total_refunds: 0,
      total_orders: paidPayments.length,
      payment_methods: [...providerTotals.values()],
      recent_campaigns: store.campaigns.slice(0, 10).map(c => serializeCampaign(c, req.user!.id)),
      recent_payments: store.payments.slice(0, 10).map(serializePayment),
      monthly_donations: [...monthlyMap.values()].sort((a, b) => a.month.localeCompare(b.month)),
    })
  })

  app.get('/api/admin/users/', requireAdmin, (req, res) => {
    res.json(paginate(store.users.map(serializeUser), req, 100))
  })

  app.post('/api/admin/users/:pk/action/', requireAdmin, (req, res) => {
    const user = store.users.find(u => u.id === Number(req.params.pk))
    if (!user) {
      res.status(404).json({ detail: 'User not found.' })
      return
    }
    const action = String(req.body?.action || '')
    if (action === 'suspend') user.status = 'suspended'
    else if (action === 'ban') user.status = 'banned'
    else if (action === 'activate') user.status = 'active'
    else if (action === 'verify') user.is_verified = true
    else {
      res.status(400).json({ detail: 'Invalid action.' })
      return
    }
    user.updated_at = new Date().toISOString()
    res.json(serializeUser(user))
  })

  app.get('/api/admin/campaigns/', requireAdmin, (req: AuthedRequest, res) => {
    const statusFilter = String(req.query.status || '')
    let list = store.campaigns
    if (statusFilter) {
      list = list.filter(c => c.status === statusFilter)
    }
    res.json(paginate(list.map(c => serializeCampaign(c, req.user!.id)), req, 100))
  })

  app.get('/api/admin/export/excel/', requireAdmin, (_req, res) => {
    const rows = [
      ['Receipt', 'Campaign', 'Amount', 'Method', 'Donor', 'Date'].join(','),
      ...store.donations
        .filter(d => d.status === 'completed')
        .map(d => {
          const title = store.campaigns.find(c => c.id === d.campaign_id)?.title ?? 'Campaign'
          return [
            d.receipt_number,
            `"${title.replace(/"/g, '""')}"`,
            d.amount,
            d.payment_method,
            `"${(d.is_anonymous ? 'Anonymous' : d.donor_name).replace(/"/g, '""')}"`,
            d.created_at.slice(0, 10),
          ].join(',')
        }),
    ]
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename=e-cawi_donations.csv')
    res.send(rows.join('\n'))
  })

  app.get('/api/admin/export/pdf/', requireAdmin, (_req, res) => {
    const lines = [
      'E-cawi Donations Report',
      ...store.donations
        .filter(d => d.status === 'completed')
        .map(d => {
          const title = store.campaigns.find(c => c.id === d.campaign_id)?.title ?? 'Campaign'
          return `${d.receipt_number} | ${title.slice(0, 32)} | $${d.amount.toFixed(2)} | ${d.created_at.slice(0, 10)}`
        }),
    ]
    const pdf = buildMinimalPdf(lines)
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', 'attachment; filename=e-cawi_report.pdf')
    res.send(pdf)
  })

  // --- FRONTEND SERVING ---
  const frontendRoot = path.resolve(process.cwd(), 'Website/frontend')
  const distDir = path.join(frontendRoot, 'dist')

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir))
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'))
    })
  } else {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      root: frontendRoot,
      configFile: path.join(frontendRoot, 'vite.config.ts'),
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  }

  app.listen(PORT, HOST, () => {
    console.log(`E-cawi server listening on http://${HOST}:${PORT}`)
  })
}

startServer().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})

# ilacaawi East Africa - Crowdfunding Platform

ilacaawi is a production-ready crowdfunding platform built for East Africa, enabling people to raise funds for medical, education, emergency, family, mosque, business, orphan, and community causes.

## Tech Stack

### Frontend
- React 19 + Vite + TypeScript
- Tailwind CSS v4 + Framer Motion
- React Router, TanStack Query, Axios
- React Hook Form + Zod validation
- i18next (English & Somali, RTL ready)
- React Hot Toast, Heroicons

### Backend
- Django 5 + Django REST Framework
- JWT Authentication (SimpleJWT)
- PostgreSQL (SQLite for development)
- Pillow, django-filter, django-cors-headers

## Features

- **Home Page** - Hero, search, featured/trending/newest/verified/emergency campaigns, categories
- **Campaign Details** - Gallery, story, progress, donations, comments, share, report
- **Donations** - ZAAD, eDahab, Premier Wallet, Bank; anonymous option; receipts
- **Create Campaign** - Full form with document upload, pending/approved/rejected workflow
- **User Dashboard** - Profile, campaigns, donations, favorites, notifications, settings
- **Admin Panel** - Statistics, approve/reject campaigns, user management, Excel/PDF export
- **Authentication** - Register, login, JWT, password reset, OTP, Google login
- **Dark Mode** - Full theme support
- **SEO** - Meta tags, Open Graph, sitemap, robots.txt, structured data

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL (optional, SQLite used by default)

### Backend Setup

```bash
cd Website/backend
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

### Frontend Setup

```bash
cd Website/frontend
npm install
npm run dev
```

Visit **http://localhost:5173**

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@caawi.so | admin123 |
| Campaign Owner | owner@caawi.so | owner123 |

## Project Structure

```
Website/
├── backend/
│   ├── accounts/       # User auth, JWT, OTP
│   ├── campaigns/      # Campaigns, categories, comments
│   ├── donations/      # Donations, receipts
│   ├── notifications/  # Real-time notifications
│   ├── core/           # Admin panel, permissions, seed
│   └── caawi/          # Django settings
├── frontend/
│   └── src/
│       ├── components/ # UI, layout, campaign components
│       ├── pages/      # All pages (home, auth, dashboard, admin)
│       ├── services/   # API service layer
│       ├── contexts/   # Auth, theme providers
│       ├── i18n/       # Translations (EN/SO)
│       └── types/      # TypeScript interfaces
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register/ | Register user |
| POST | /api/auth/login/ | Login (JWT) |
| GET | /api/campaigns/ | List campaigns |
| POST | /api/campaigns/ | Create campaign |
| GET | /api/campaigns/{slug}/ | Campaign detail |
| POST | /api/donations/ | Make donation |
| GET | /api/admin/dashboard/ | Admin statistics |

## Production Deployment

1. Set `DEBUG=False` and configure PostgreSQL in `.env`
2. Set a strong `SECRET_KEY`
3. Configure email settings for OTP/verification
4. Run `python manage.py collectstatic`
5. Build frontend: `npm run build`
6. Serve with Nginx + Gunicorn

## License

MIT License - Built for East Africa

# ilacaawi Payment Gateway Documentation

Production-ready automatic payment system for the ilacaawi East Africa crowdfunding platform.

## Architecture

```
Checkout (React) → POST /api/payments/create/
       ↓
Payment Processor → Stripe / ZAAD / eDahab
       ↓
Webhook → Verify → Complete Payment
       ↓
Celery Tasks → Invoice PDF → Email → SMS → Notifications
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Django 5+, DRF, JWT |
| Database | PostgreSQL (SQLite dev) |
| Queue | Celery + Redis |
| Payments | Stripe, ZAAD, eDahab |
| Frontend | React 19, Tailwind CSS, TypeScript |
| Deploy | Docker, Nginx, Gunicorn |

## Installation

```bash
# Backend
cd Website/backend
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver

# Celery worker (optional in dev with CELERY_TASK_ALWAYS_EAGER=True)
celery -A caawi worker -l info

# Frontend
cd Website/frontend
npm install
npm run dev
```

## Environment Variables

See `backend/.env.example` for all variables.

| Variable | Description |
|----------|-------------|
| `PAYMENT_SANDBOX_MODE` | `True` for dev (auto mobile money sandbox) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (frontend) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `ZAAD_*` | Telesom ZAAD API credentials |
| `EDAHAB_*` | Dahabshiil eDahab API credentials |
| `CELERY_BROKER_URL` | Redis URL for Celery |

## API Endpoints

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create/` | Create payment & initiate gateway |
| POST | `/api/payments/verify/` | Verify payment status |
| GET | `/api/payments/history/` | User payment history |
| POST | `/api/payments/refund/` | Admin refund |
| POST | `/api/payments/sandbox/confirm/` | Dev sandbox confirm |

### Stripe
| POST | `/api/payments/stripe/create/` | Create Stripe payment |
| POST | `/api/payments/stripe/webhook/` | Stripe webhook |

### ZAAD / eDahab
| POST | `/api/payments/zaad/create/` | Initiate ZAAD payment |
| POST | `/api/payments/zaad/webhook/` | ZAAD callback |
| POST | `/api/payments/edahab/create/` | Initiate eDahab payment |
| POST | `/api/payments/edahab/webhook/` | eDahab callback |

### Orders & Invoices
| GET | `/api/orders/history/` | Order history |
| GET | `/api/invoices/` | User invoices |
| GET | `/api/invoices/download/<number>/` | Download PDF |

## Payment Flow

1. Customer opens checkout at `/campaigns/:slug/donate`
2. Enters name, email, phone, amount
3. Selects payment method (Stripe / ZAAD / eDahab / Bank)
4. Clicks **Pay Now**
5. Backend creates Order → Donation (pending) → Payment (pending)
6. Gateway initiates charge (Stripe redirect / USSD push)
7. Webhook receives confirmation
8. Payment marked **paid** → campaign updated
9. Celery generates invoice, sends email & SMS
10. Success page shown

## Stripe Setup

1. Create account at [stripe.com](https://stripe.com)
2. Get test keys from Dashboard → Developers → API keys
3. Set `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`
4. Create webhook endpoint: `https://yourdomain.com/api/payments/stripe/webhook/`
5. Events: `payment_intent.succeeded`, `checkout.session.completed`, `payment_intent.payment_failed`
6. Set `STRIPE_WEBHOOK_SECRET`

## ZAAD Setup

1. Register as Telesom merchant
2. Obtain API credentials from Telesom
3. Set `ZAAD_API_URL`, `ZAAD_MERCHANT_ID`, `ZAAD_API_KEY`, `ZAAD_API_SECRET`
4. Configure callback URL: `/api/payments/zaad/webhook/`

## eDahab Setup

1. Register with Dahabshiil merchant services
2. Obtain API credentials
3. Set `EDAHAB_*` environment variables
4. Configure callback URL: `/api/payments/edahab/webhook/`

## Docker Deployment

```bash
cd Website
docker-compose up -d
```

Services: `db`, `redis`, `backend`, `celery`, `frontend`, `nginx`

## Production Checklist

- [ ] Set `DEBUG=False`
- [ ] Use PostgreSQL
- [ ] Set strong `SECRET_KEY`
- [ ] Configure HTTPS (Nginx SSL)
- [ ] Set `PAYMENT_SANDBOX_MODE=False`
- [ ] Configure real Stripe/ZAAD/eDahab credentials
- [ ] Set up Stripe webhooks with HTTPS URL
- [ ] Run Celery worker + Redis
- [ ] Configure SMTP for emails
- [ ] Configure SMS provider
- [ ] Set `CELERY_TASK_ALWAYS_EAGER=False`

## Database Models

| Model | App | Purpose |
|-------|-----|---------|
| Payment | payments | Core payment record |
| PaymentAttempt | payments | Retry tracking |
| Transaction | payments | Provider transactions |
| Refund | payments | Refund records |
| WebhookLog | payments | Webhook audit log |
| AuditLog | payments | Security audit trail |
| Order | orders | Checkout orders |
| OrderItem | orders | Line items |
| Product | products | Products/campaigns |
| Invoice | invoices | PDF invoices |
| Subscription | subscriptions | Recurring billing |

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Payment stuck pending | Call `/api/payments/verify/` or check webhook logs in admin |
| Stripe webhook fails | Verify `STRIPE_WEBHOOK_SECRET` and HTTPS |
| Mobile money not confirming | Ensure `PAYMENT_SANDBOX_MODE=True` for dev; use sandbox confirm endpoint |
| Invoice not generated | Check Celery worker logs; `CELERY_TASK_ALWAYS_EAGER=True` runs inline in dev |
| Email not sent | Check `EMAIL_BACKEND` and SMTP settings |

## Security

- JWT authentication on protected endpoints
- Webhook signature verification (Stripe)
- Idempotency keys prevent duplicate payments
- WebhookLog deduplication by event_id
- AuditLog for all payment actions
- Rate limiting via DRF throttling
- Never expose secret keys in frontend

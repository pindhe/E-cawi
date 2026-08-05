# ilacaawi East Africa

East Africa crowdfunding platform — all project code lives in the **`Website/`** folder.

## Quick Start

```bash
cd Website

# Backend (terminal 1)
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver

# Frontend (terminal 2)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

See [Website/README.md](Website/README.md) for full documentation.

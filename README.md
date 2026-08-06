# ilacaawi East Africa

East Africa crowdfunding platform — all project code lives in the **`Website/`** folder.
<p align="center">
  <img src="Screenshot 2026-07-10 173458.png" width="900"/>
</p>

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

[Project Name: Titanic Survival]


Overview
This project builds a machine learning pipeline to predict passenger survival on the Titanic based on historical data. It includes automated data validation, cleaning, and preprocessing modules.

Web App (Production)
This repo also includes a React UI + Node API under `web-app/`.

Prerequisites (Web)
.Python 3.11+
.Node.js 18+

One-time setup (Web)
1. Put `Titanic_train.csv` inside `data/`
2. Build ML artifacts:
   py -3 ml_service\\build_models.py

Run (Production mode)
1. npm install
2. npm run build
3. Set environment variables (see `.env.example`):
   - NODE_ENV=production
   - AUTH_USER=...
   - AUTH_PASS=...
   - ALLOWED_ORIGINS=https://your-domain.com   (required in production)
4. npm start

Run (Local development)
1. Start the API (Terminal 1):
   - npm run server
2. Start the UI (Terminal 2):
   - npm run dev

If you see `:5173/api/login` returning **500** in the browser console, it almost always means the
UI (Vite) proxy cannot reach the API at `http://127.0.0.1:3847` (the API isn’t running or is on a different port).
Confirm the API is up at: `http://127.0.0.1:3847/health`.

If you see Vite log `Error: connect ECONNREFUSED 127.0.0.1:3847`, it means **nothing is listening on port 3847**.
Start the API with `npm run server` (from the repo root) or update the dev proxy target:
- Set `API_URL=http://127.0.0.1:<your-port>` before running `npm run dev` (from `web-app/client`)
- Or set `VITE_API_URL` if you want the client to talk to a remote API directly.

Health check: GET /health

Deploy on Netlify (Frontend) + Separate Backend (Required)
Netlify hosts static files only. The endpoints `/api/login`, `/api/predict`, `/api/models`, `/api/charts`
must be served by the Node API (`web-app/server`) running somewhere else.

1) Deploy backend (Node API)
- Run this on a server that supports Node + Python (VPS / Render / Railway).
- Set env vars (see `.env.example`), at minimum:
  - NODE_ENV=production
  - AUTH_USER=...
  - AUTH_PASS=...
  - ALLOWED_ORIGINS=https://<your-netlify-site>.netlify.app
- Start with:
  - npm install
  - py -3 ml_service\\build_models.py
  - npm start

2) Deploy frontend on Netlify
- Build command: `npm install && npm run build --workspace=titanic-web-client`
- Publish directory: `web-app/client/dist`
- Environment variable (Netlify → Site settings → Environment variables):
  - VITE_API_URL=https://<your-backend-domain>

Then redeploy the Netlify site. Login will work because the frontend will call:
`VITE_API_URL + /api/login` instead of Netlify’s `/api/login` (404).

Docker (Backend in one command)
If you want a production-like run locally or on a VPS:
1) Put `Titanic_train.csv` into `./data/`
2) Copy `.env.example` → `.env` and edit values (optional)
3) Run:
   docker compose up --build

API will be on: http://localhost:3847


Project Structure
```text
D:\AI_Project\
├── data/
│   ├                        # Original, immutable data
│   │── Titanic_train.csv
│   │── Titanic_test.csv
│   └── processed/           # Transformed data
├── src/                     # Source code
│   ├── __init__.py
│   ├── data_loader.py       # Data ingestion and validation
│   ├── preprocessor.py      # Imputation and encoding logic
│   └── model.py             # Model training/prediction scripts
├── tests/                   # Testing suite
│   ├── __init__.py
│   └── test_data_loader.py
├── .gitignore               # Files to exclude from Git
├── README.md                # Project documentation
└── requirements.txt         # Project dependencies


Getting Started

Prerequisites
List what the user needs installed on their machine:

.Python 3.11+
.Git

Installation

# Clone the repository
git clone https://github.com/Abdalrhman20474/Titanic_Project.git
cd AI_Project

# Create and activate a virtual environment
python -m venv venv

# On Windows:
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt


How to Run
1. Data Setup
Place your Titanic_train.csv and Titanic_test.csv files into the data/ directory.

2. Run Tests
Verify the pipeline is working correctly:
python tests/test_data_loader.py

3. Run the Pipeline (Once you have your preprocessing and model scripts ready)
python src/main.py


Tech Stack:
   Language: Python
   Libraries: pandas, scikit-learn, pytest
   Development: Virtual Environments, Git
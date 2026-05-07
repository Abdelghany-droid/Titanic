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

Health check: GET /health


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
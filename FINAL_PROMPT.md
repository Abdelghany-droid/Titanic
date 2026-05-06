# Final project prompt (reference)

Use this document as the single place that lists **all five ML models** and the product requirements for the Titanic Survival stack.

## Five models (scikit-learn)

All models are trained in `ml_service/build_models.py` on the same preprocessed Titanic training set (`src/Data_Preprocessing.py` pipeline: cleaning, imputation, encoding, `FamilySize`, column alignment, then MinMax scaling of `Age` and `Fare` on the training split only).

1. **Logistic Regression** — `LogisticRegression(max_iter=500)`
2. **Decision Tree** — `DecisionTreeClassifier(criterion="entropy", max_depth=6)`
3. **Random Forest** — `RandomForestClassifier(n_estimators=120, max_depth=8)`
4. **Support Vector Machine (SVC)** — `SVC(kernel="rbf", probability=True)`
5. **K-Nearest Neighbors** — `KNeighborsClassifier(n_neighbors=7)`

Artifacts: `ml_service/artifacts/model_*.joblib`, `metrics.json`, `feature_columns.joblib`, `scale_state.joblib`.

## Product requirements (implemented under `web-app/`)

- **Login**: Username `Abdelghany`, password `123456` (demo auth in `web-app/server/src/index.js`).
- **Theme**: Dark purple UI (React client CSS variables).
- **Tabs**: (1) Prediction, (2) Graphs, (3) All Models.
- **Layouts**: Portrait and landscape — responsive tab bar (bottom rail in portrait, sidebar in landscape / wide width).
- **Platforms**:
  - **Web**: Vite dev server + Node API.
  - **Desktop**: Electron wrapper (`web-app/client/electron-main.cjs`).
  - **Mobile**: Capacitor config (`web-app/client/capacitor.config.json`); after `npm run build`, run `npx cap add ios` / `android` and open native projects. Point `VITE_API_URL` at your machine’s API URL (not `localhost` on a physical device).

## Original Python project

`main.py`, `src/*.py`, and `data/` are unchanged by this stack. The new pieces are **`ml_service/`** and **`web-app/`** only.

## Commands (quick start)

```bash
# Train / refresh models (from repo root)
python ml_service/build_models.py

# API
cd web-app/server && npm install && npm start

# Web UI (proxies /api to the server)
cd web-app/client && npm install && npm run dev
```

Optional desktop (after `npm run build` in client):

```bash
cd web-app/client && npx electron electron-main.cjs
```

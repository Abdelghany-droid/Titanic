"""
Read one JSON object from stdin, write prediction JSON to stdout.
Invoked by Node: python predict_cli.py < payload.json
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS = Path(__file__).resolve().parent / "artifacts"
sys.path.insert(0, str(ROOT / "src"))

from Data_Preprocessing import preprocess  # noqa: E402
from models.artifact_store import (  # noqa: E402
    load_feature_columns,
    load_model,
    load_scale_state,
    model_path,
)


def raw_row_to_frame(payload: dict) -> pd.DataFrame:
    """Build a single-row frame matching Titanic_train raw columns (minus Survived)."""
    row = {
        "Pclass": int(payload["Pclass"]),
        "Name": "Api, User",
        "Sex": str(payload["Sex"]).lower().strip(),
        "Age": float(payload.get("Age", 30)),
        "SibSp": int(payload.get("SibSp", 0)),
        "Parch": int(payload.get("Parch", 0)),
        "Ticket": "0",
        "Fare": float(payload.get("Fare", 0)),
        "Cabin": "",
        "Embarked": str(payload.get("Embarked", "S")).upper().strip(),
    }
    return pd.DataFrame([row])


def apply_scale(df: pd.DataFrame, scale_state: dict) -> pd.DataFrame:
    df = df.copy()
    mins, maxs = scale_state["mins"], scale_state["maxs"]
    for c in mins:
        if c in df.columns:
            lo, hi = mins[c], maxs[c]
            if hi == lo:
                hi = lo + 1.0
            df[c] = (df[c] - lo) / (hi - lo)
    return df


def predict_one(model_id: str, features: dict) -> dict:
    p = model_path(model_id)
    if not p.exists():
        return {"ok": False, "error": f"Unknown or missing model: {model_id}"}

    feature_columns: list = load_feature_columns()
    scale_state: dict = load_scale_state()
    model = load_model(model_id)

    df = raw_row_to_frame(features)
    df = preprocess(df)
    df = df.reindex(columns=feature_columns, fill_value=0)
    df = apply_scale(df, scale_state)

    survived = int(model.predict(df)[0])
    out: dict = {"ok": True, "survived": survived, "model": model_id}
    if hasattr(model, "predict_proba"):
        try:
            proba = model.predict_proba(df)[0].tolist()
            out["probabilities"] = {
                "not_survived": round(proba[0], 4),
                "survived": round(proba[1], 4),
            }
        except Exception:
            # e.g. sklearn version mismatch after unpickling — class prediction still valid
            pass
    return out


def main() -> None:
    try:
        data = json.loads(sys.stdin.read())
    except json.JSONDecodeError as e:
        print(json.dumps({"ok": False, "error": str(e)}))
        sys.exit(1)

    model_id = data.get("model", "logistic_regression")
    features = data.get("features") or {}
    required = ("Pclass", "Sex")
    missing = [k for k in required if k not in features]
    if missing:
        print(json.dumps({"ok": False, "error": f"Missing: {missing}"}))
        sys.exit(1)

    result = predict_one(model_id, features)
    print(json.dumps(result))


if __name__ == "__main__":
    main()

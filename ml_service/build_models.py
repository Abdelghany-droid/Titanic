"""
Train five sklearn models on Titanic data; save artifacts for Node-backed API.
Run from project root: python ml_service/build_models.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS = Path(__file__).resolve().parent / "artifacts"
sys.path.insert(0, str(ROOT / "src"))

from Data_Preprocessing import preprocess, separate_target  # noqa: E402

from models.model_registry import get_model_specs  # noqa: E402


def scale_columns(
    df: pd.DataFrame, cols: list[str], scaler: dict | None = None
) -> tuple[pd.DataFrame, dict]:
    """MinMax scale Age/Fare; if scaler provided, apply training min/max only."""
    df = df.copy()
    if not cols:
        return df, {"mins": {}, "maxs": {}}
    mins: dict[str, float] = {}
    maxs: dict[str, float] = {}
    for c in cols:
        if scaler is not None:
            lo, hi = scaler["mins"][c], scaler["maxs"][c]
        else:
            lo, hi = float(df[c].min()), float(df[c].max())
            if hi == lo:
                hi = lo + 1.0
        mins[c] = lo
        maxs[c] = hi
        df[c] = (df[c] - lo) / (hi - lo)
    return df, {"mins": mins, "maxs": maxs}


def main() -> None:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    train_path = ROOT / "data" / "Titanic_train.csv"
    if not train_path.exists():
        raise SystemExit(f"Missing training CSV: {train_path}")

    train = pd.read_csv(train_path)
    X, y = separate_target(train, "Survived")
    X = preprocess(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scale_cols = [c for c in ("Age", "Fare") if c in X_train.columns]
    X_train, scale_state = scale_columns(X_train, scale_cols)
    X_test, _ = scale_columns(X_test, scale_cols, scaler=scale_state)

    feature_columns = list(X_train.columns)
    joblib.dump(feature_columns, ARTIFACTS / "feature_columns.joblib")
    joblib.dump(scale_state, ARTIFACTS / "scale_state.joblib")

    # Imputation stats from training (for single-row prediction)
    raw_train = pd.read_csv(train_path)
    median_age = float(raw_train["Age"].median())
    mode_embarked = str(raw_train["Embarked"].mode().iloc[0])
    stats = {
        "median_age": median_age,
        "mode_embarked": mode_embarked,
        "feature_columns": feature_columns,
    }
    (ARTIFACTS / "training_stats.json").write_text(json.dumps(stats, indent=2), encoding="utf-8")

    metrics: dict[str, dict] = {}
    for spec in get_model_specs():
        name = spec.id
        model = spec.builder()
        model.fit(X_train, y_train)
        pred = model.predict(X_test)
        acc = float(accuracy_score(y_test, pred))
        metrics[name] = {
            "id": name,
            "display_name": spec.display_name,
            "accuracy": round(acc, 4),
        }
        joblib.dump(model, ARTIFACTS / f"model_{name}.joblib")

    (ARTIFACTS / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print("Saved artifacts to", ARTIFACTS)
    for m in metrics.values():
        print(f"  {m['display_name']}: accuracy={m['accuracy']}")


if __name__ == "__main__":
    main()

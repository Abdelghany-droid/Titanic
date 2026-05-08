from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List

import joblib


def artifacts_dir() -> Path:
    return Path(__file__).resolve().parent.parent / "artifacts"


def model_path(model_id: str) -> Path:
    return artifacts_dir() / f"model_{model_id}.joblib"


def feature_columns_path() -> Path:
    return artifacts_dir() / "feature_columns.joblib"


def scale_state_path() -> Path:
    return artifacts_dir() / "scale_state.joblib"


def training_stats_path() -> Path:
    return artifacts_dir() / "training_stats.json"


def metrics_path() -> Path:
    return artifacts_dir() / "metrics.json"


def load_feature_columns() -> List[str]:
    return list(joblib.load(feature_columns_path()))


def load_scale_state() -> Dict[str, Any]:
    return dict(joblib.load(scale_state_path()))


def load_model(model_id: str) -> Any:
    return joblib.load(model_path(model_id))


def load_metrics() -> Dict[str, Any]:
    return json.loads(metrics_path().read_text(encoding="utf-8"))


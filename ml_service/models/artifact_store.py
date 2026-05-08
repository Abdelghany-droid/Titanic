"""
User-friendly module name for ML artifact paths and loaders.

This file intentionally re-exports from `artifacts.py` so the codebase stays readable:
`from models.artifact_store import load_model`
"""

from __future__ import annotations

from .artifacts import (
    artifacts_dir,
    feature_columns_path,
    load_feature_columns,
    load_metrics,
    load_model,
    load_scale_state,
    metrics_path,
    model_path,
    scale_state_path,
    training_stats_path,
)

__all__ = [
    "artifacts_dir",
    "model_path",
    "feature_columns_path",
    "scale_state_path",
    "training_stats_path",
    "metrics_path",
    "load_feature_columns",
    "load_scale_state",
    "load_model",
    "load_metrics",
]


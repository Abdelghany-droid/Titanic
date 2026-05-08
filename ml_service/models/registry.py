"""
Central registry for all ML models used by the web stack.

- Training (`ml_service/build_models.py`) and inference (`ml_service/predict_cli.py`)
  both rely on this module to avoid duplicated model definitions across the project.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Callable, Dict, List

from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier


@dataclass(frozen=True)
class ModelSpec:
    id: str
    display_name: str
    builder: Callable[[], object]


def get_model_specs() -> List[ModelSpec]:
    """
    Single source of truth for which models exist in the app.

    Note: KNN is part of the supported model set.
    """

    return [
        ModelSpec(
            id="logistic_regression",
            display_name="Logistic Regression",
            builder=lambda: LogisticRegression(max_iter=500, random_state=42),
        ),
        ModelSpec(
            id="decision_tree",
            display_name="Decision Tree",
            builder=lambda: DecisionTreeClassifier(
                criterion="entropy", max_depth=6, random_state=42
            ),
        ),
        ModelSpec(
            id="random_forest",
            display_name="Random Forest",
            builder=lambda: RandomForestClassifier(
                n_estimators=120, max_depth=8, random_state=42
            ),
        ),
        ModelSpec(
            id="svm",
            display_name="Support Vector Machine (SVM)",
            builder=lambda: SVC(kernel="rbf", probability=True, random_state=42),
        ),
        ModelSpec(
            id="knn",
            display_name="K-Nearest Neighbors (KNN)",
            builder=lambda: KNeighborsClassifier(n_neighbors=7),
        ),
    ]


def get_display_name_map() -> Dict[str, str]:
    return {m.id: m.display_name for m in get_model_specs()}


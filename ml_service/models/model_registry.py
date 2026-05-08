"""
User-friendly module name for the centralized model registry.

This file intentionally re-exports from `registry.py` to keep imports readable:
`from models.model_registry import get_model_specs`
"""

from __future__ import annotations

from .registry import ModelSpec, get_display_name_map, get_model_specs

__all__ = ["ModelSpec", "get_model_specs", "get_display_name_map"]


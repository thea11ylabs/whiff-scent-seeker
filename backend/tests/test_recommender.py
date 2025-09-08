from __future__ import annotations

import pandas as pd
from app.recommender.fragrance_recommender import (
    load_relational_mapping,
    recommend_similar_fragrances,
    extract_all_notes,
)


def test_sanity_imports():
    assert callable(load_relational_mapping)
    assert callable(recommend_similar_fragrances)
    assert callable(extract_all_notes)



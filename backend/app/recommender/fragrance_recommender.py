from __future__ import annotations

# Copied from project root and kept as-is to preserve behavior.
# Minor adjustments: none. Module is now importable via `app.recommender.fragrance_recommender`.

"""
Fragrance Recommender System

This module implements a recommendation system for fragrances based on
note matching and accord similarity using dot product calculations.
"""

import pandas as pd
import numpy as np
import re
# Lightweight cosine similarity to avoid heavy scikit-learn dependency
import numpy as _np_for_cos

def cosine_similarity(a, b):
    """Compute cosine similarity between 2D arrays a and b (rows are samples).
    Returns a matrix of shape (a_rows, b_rows).
    """
    a = _np_for_cos.asarray(a, dtype=float)
    b = _np_for_cos.asarray(b, dtype=float)
    # Normalize rows
    def _row_norm(x):
        n = _np_for_cos.linalg.norm(x, axis=1, keepdims=True)
        n[n == 0] = 1.0
        return x / n
    a_n = _row_norm(a)
    b_n = _row_norm(b)
    return a_n @ b_n.T
from collections import Counter

# Optional fuzzy matching dependency
try:
    from rapidfuzz import fuzz

    def _fuzzy_ratio(a: str, b: str) -> float:
        return float(fuzz.partial_ratio(a, b))

except Exception:  # pragma: no cover - graceful fallback
    from difflib import SequenceMatcher

    def _fuzzy_ratio(a: str, b: str) -> float:
        return SequenceMatcher(None, a, b).ratio() * 100.0


# Load the relational mapping
def load_relational_mapping(file_path):
    """Load the relational mapping dictionary from Python file"""
    with open(file_path, "r") as f:
        content = f.read()

    # This is a simplistic approach - in production code you would use
    # abstract syntax trees (ast) to properly evaluate the Python code
    # For now, we'll just extract the main categories
    accord_categories = [
        "amber",
        "aquatic",
        "aromatic",
        "chypre",
        "citrus",
        "floral",
        "fougère",
        "fruity",
        "gourmand",
        "green",
        "leather",
        "spicy",
        "woody",
    ]

    mapping = {}

    for accord in accord_categories:
        # Extract definitional notes
        def_pattern = rf'"{accord}":\s*{{.*?"definitional_notes":\s*\[(.*?)\]'
        def_match = re.search(def_pattern, content, re.DOTALL)
        if def_match:
            notes_str = def_match.group(1)
            notes = re.findall(r'"([^"]+)"', notes_str)
            mapping[accord] = {
                "definitional_notes": notes,
                "common_partners": [],
                "modifiers": {},
            }

        # Extract common partners
        if accord in mapping:
            partners_pattern = rf'"{accord}":\s*{{.*?"common_partners":\s*\[(.*?)\]'
            partners_match = re.search(partners_pattern, content, re.DOTALL)
            if partners_match:
                partners_str = partners_match.group(1)
                partners = re.findall(r'"([^"]+)"', partners_str)
                mapping[accord]["common_partners"] = partners

    return mapping


# Normalize a note string
def normalize_note(note):
    """Normalize a note name for better matching"""
    if not isinstance(note, str):
        return ""

    # Remove any text in parentheses
    note = re.sub(r"\([^)]*\)", "", note)
    # Convert to lowercase and remove special characters
    note = re.sub(r"[^a-z0-9\s]", "", note.lower())
    return note.strip()


# Extract all unique notes from a dataframe
def extract_all_notes(df):
    """Extract all unique notes from the dataset"""
    all_notes = set()

    for _, row in df.iterrows():
        for note_col in ["top_notes", "middle_notes", "base_notes"]:
            if isinstance(row[note_col], str):
                notes = [normalize_note(note) for note in row[note_col].split(",")]
                all_notes.update(notes)

    return sorted(list(all_notes))


# Create a vector for a fragrance based on its notes
def create_note_vector(fragrance, all_notes, fuzzy_threshold: int = 85):
    """Create a binary vector indicating presence of notes"""
    vector = np.zeros(len(all_notes))

    # Extract notes from the fragrance
    frag_notes = []
    for note_col in ["top_notes", "middle_notes", "base_notes"]:
        if isinstance(fragrance[note_col], str):
            frag_notes.extend(
                [normalize_note(note) for note in fragrance[note_col].split(",")]
            )

    # Mark presence of notes in vector
    for i, note in enumerate(all_notes):
        # exact or substring match
        if note in frag_notes or any(note in frag_note for frag_note in frag_notes):
            vector[i] = 1
            continue
        # fuzzy match against any fragrance note
        for frag_note in frag_notes:
            if frag_note and _fuzzy_ratio(note, frag_note) >= fuzzy_threshold:
                vector[i] = 1
                break

    return vector


# Create an accord vector for a fragrance
def create_accord_vector(
    fragrance, accord_mapping, all_accords, fuzzy_threshold: int = 85
):
    """Create a vector representing accord strengths"""
    vector = np.zeros(len(all_accords))

    # Extract notes from the fragrance
    frag_notes = []
    for note_col in ["top_notes", "middle_notes", "base_notes"]:
        if isinstance(fragrance[note_col], str):
            frag_notes.extend(
                [normalize_note(note) for note in fragrance[note_col].split(",")]
            )

    # Calculate strength of each accord based on note matches
    for i, accord in enumerate(all_accords):
        if accord in accord_mapping:
            # Get all notes related to this accord
            accord_notes = [
                normalize_note(note)
                for note in accord_mapping[accord]["definitional_notes"]
                + accord_mapping[accord]["common_partners"]
            ]

            # Count matches between fragrance notes and accord notes (with fuzzy matching)
            match_count = 0
            for frag_note in frag_notes:
                for accord_note in accord_notes:
                    if not frag_note or not accord_note:
                        continue
                    if (
                        (frag_note in accord_note)
                        or (accord_note in frag_note)
                        or (_fuzzy_ratio(frag_note, accord_note) >= fuzzy_threshold)
                    ):
                        match_count += 1
                        break

            # Set accord strength based on matches
            if match_count > 0:
                vector[i] = match_count / len(
                    frag_notes
                )  # Normalize by fragrance note count

    # Also incorporate explicitly stated accords if available
    if isinstance(fragrance.get("main_accords"), str):
        stated_accords = [
            a.strip().lower() for a in fragrance["main_accords"].split(",")
        ]
        for i, accord in enumerate(all_accords):
            if accord in stated_accords:
                vector[i] = max(
                    vector[i], 0.8
                )  # Give high weight to explicitly stated accords

    return vector


# Create a combined vector using both notes and accords
def create_combined_vector(
    fragrance, all_notes, accord_mapping, all_accords, fuzzy_threshold: int = 85
):
    """Create a combined vector with both note and accord information"""
    note_vector = create_note_vector(
        fragrance, all_notes, fuzzy_threshold=fuzzy_threshold
    )
    accord_vector = create_accord_vector(
        fragrance, accord_mapping, all_accords, fuzzy_threshold=fuzzy_threshold
    )

    # Combine vectors (you can adjust weights to give more importance to notes or accords)
    combined = np.concatenate([note_vector * 0.6, accord_vector * 0.4])

    return combined


# Extract notes from fragrances
def extract_notes_from_perfumes(
    perfume_names: list[str],
    df: pd.DataFrame,
    limit_per_perfume: int = None
) -> dict:
    """Extract notes from specified perfumes to build a user preference profile.
    
    Args:
        perfume_names: List of perfume names to extract notes from
        df: DataFrame containing perfume data
        limit_per_perfume: Maximum number of notes to extract per perfume
        
    Returns:
        Dictionary with notes categorized by type and a list of accords
    """
    result = {
        "top_notes": [],
        "middle_notes": [],
        "base_notes": [],
        "main_accords": []
    }
    
    for name in perfume_names:
        # Find exact matches first
        matches = df[df["name"].str.lower() == name.lower()]
        
        # If no exact match, try fuzzy matching
        if len(matches) == 0:
            # Calculate similarity scores for all names
            similarities = []
            for idx, row in df.iterrows():
                if isinstance(row["name"], str):
                    similarity = _fuzzy_ratio(name.lower(), row["name"].lower())
                    if similarity > 85:  # High threshold for confidence
                        similarities.append((idx, similarity))
            
            # Sort by similarity score and take the best match
            if similarities:
                similarities.sort(key=lambda x: x[1], reverse=True)
                best_match_idx = similarities[0][0]
                matches = df.iloc[[best_match_idx]]
        
        if len(matches) > 0:
            perfume = matches.iloc[0]
            
            # Extract top notes
            if isinstance(perfume.get("top_notes"), str) and perfume["top_notes"]:
                top_notes = [n.strip() for n in perfume["top_notes"].split(",")]
                if limit_per_perfume:
                    top_notes = top_notes[:limit_per_perfume]
                result["top_notes"].extend(top_notes)
            
            # Extract middle notes
            if isinstance(perfume.get("middle_notes"), str) and perfume["middle_notes"]:
                middle_notes = [n.strip() for n in perfume["middle_notes"].split(",")]
                if limit_per_perfume:
                    middle_notes = middle_notes[:limit_per_perfume]
                result["middle_notes"].extend(middle_notes)
            
            # Extract base notes
            if isinstance(perfume.get("base_notes"), str) and perfume["base_notes"]:
                base_notes = [n.strip() for n in perfume["base_notes"].split(",")]
                if limit_per_perfume:
                    base_notes = base_notes[:limit_per_perfume]
                result["base_notes"].extend(base_notes)
            
            # Extract main accords
            if isinstance(perfume.get("main_accords"), str) and perfume["main_accords"]:
                accords = [a.strip() for a in perfume["main_accords"].split(",")]
                result["main_accords"].extend(accords)
    
    # Remove duplicates while preserving order
    for key in result:
        seen = set()
        result[key] = [x for x in result[key] if not (x in seen or seen.add(x))]
    
    return result


# Recommend similar fragrances
def recommend_similar_fragrances(
    target_fragrance_name,
    df,
    mapping,
    top_n=5,
    method="combined",
    fuzzy_threshold: int = 85,
    owned_perfumes: list[str] | None = None,
):
    """Recommend similar fragrances to the target fragrance.
    
    Args:
        target_fragrance_name: Name of the target fragrance
        df: DataFrame containing all fragrances
        mapping: Dictionary mapping accords to notes
        top_n: Number of recommendations to return
        method: One of 'notes', 'accords', or 'combined'
        fuzzy_threshold: Threshold for fuzzy matching of note names
        
    Returns:
        List of recommended fragrances with similarity scores
    """
    # Find target fragrance
    target_idx = df[df["name"].str.lower() == target_fragrance_name.lower()].index
    if len(target_idx) == 0:
        return []

    target_idx = target_idx[0]
    target_fragrance_data = df.iloc[target_idx]

    # Get all unique notes and accords
    all_notes = extract_all_notes(df)
    all_accords = sorted(list(mapping.keys()))

    # Create vectors based on selected method
    if method == "notes":
        vectors = np.array(
            [
                create_note_vector(row, all_notes, fuzzy_threshold=fuzzy_threshold)
                for _, row in df.iterrows()
            ]
        )
        target_vector = vectors[target_idx].reshape(1, -1)
    elif method == "accords":
        vectors = np.array(
            [
                create_accord_vector(
                    row, mapping, all_accords, fuzzy_threshold=fuzzy_threshold
                )
                for _, row in df.iterrows()
            ]
        )
        target_vector = vectors[target_idx].reshape(1, -1)
    else:  # combined
        vectors = np.array(
            [
                create_combined_vector(
                    row,
                    all_notes,
                    mapping,
                    all_accords,
                    fuzzy_threshold=fuzzy_threshold,
                )
                for _, row in df.iterrows()
            ]
        )
        target_vector = vectors[target_idx].reshape(1, -1)

    # Calculate similarities
    similarities = cosine_similarity(target_vector, vectors)[0]

    # Get top similar fragrances (excluding self and already-owned perfumes)
    similar_indices = similarities.argsort()[::-1]
    
    recommendations = []
    for idx in similar_indices:
        if len(recommendations) >= top_n:
            break
            
        fragrance_name = df.iloc[idx]["name"]
        
        # Exclude self
        if idx == target_idx:
            continue
            
        # Exclude already-owned perfumes
        if owned_perfumes and fragrance_name in owned_perfumes:
            continue
            
        recommendations.append(
            {
                "name": fragrance_name,
                "brand": df.iloc[idx]["by"],
                "similarity": round(similarities[idx], 3),
                "main_accords": df.iloc[idx]["main_accords"],
                "total_rating": df.iloc[idx]["total_rating"],
                "longevity": _get_longevity_score(df.iloc[idx]),
            }
        )

    return recommendations


# --------------------------- Weighted Scoring Utilities ---------------------------


def _parse_ratings_score(total_rating_value: str) -> float:
    """Extract rating score from strings like '7.6 (449 Ratings)'."""
    if not isinstance(total_rating_value, str):
        return 0.0
    match = re.search(r"([\d\.]+)", total_rating_value)
    if match:
        try:
            return float(match.group(1))
        except (ValueError, TypeError):
            return 0.0
    return 0.0


def _parse_concentration(row: dict) -> str | None:
    """Infer concentration from link, name or description fields.
    Returns one of {'extrait','parfum','edp','edt','edc'} or None.
    Used to determine longevity score (1-3)."""
    candidates = []
    # Check typical fields that might contain concentration info
    for key in ("link", "matched_parfumo_url", "name", "description", "concentration"):
        val = row.get(key)
        if isinstance(val, str):
            candidates.append(val.lower())
    
    joined = " ".join(candidates)
    
    # Advanced extraction logic with prioritized matching
    # 1. Extrait/Pure Perfume (highest concentration: 20-30%)
    if any(k in joined for k in ("extrait", "pure perfume", "parfum extract", "perfume extract", 
                              "extrait-de-parfum", "extrait de parfum")):
        return "extrait"
    
    # 2. Parfum (high concentration: 15-25%)
    if any(k in joined for k in ("parfum", "perfume")) and not any(k in joined for k in 
                                                                ("eau de parfum", "eau-de-parfum")):
        return "parfum"
    
    # 3. Eau de Parfum (medium-high concentration: 10-20%)
    if any(k in joined for k in ("eau-de-parfum", "eau de parfum", "edp")):
        return "edp"
    
    # 4. Eau de Toilette (medium concentration: 5-15%)
    if any(k in joined for k in ("eau-de-toilette", "eau de toilette", "edt")):
        return "edt"
    
    # 5. Eau de Cologne (low concentration: 2-4%)
    if any(k in joined for k in ("eau-de-cologne", "eau de cologne", "edc", "cologne")):
        return "edc"
    
    # Advanced detection from concentration percentage if available
    conc_match = re.search(r'(\d+(?:\.\d+)?)%', joined)
    if conc_match:
        try:
            percentage = float(conc_match.group(1))
            if percentage >= 20:  # 20%+ = Extrait
                return "extrait"
            elif percentage >= 15:  # 15-20% = Parfum
                return "parfum"
            elif percentage >= 10:  # 10-15% = EDP
                return "edp"
            elif percentage >= 5:   # 5-10% = EDT
                return "edt"
            else:  # <5% = EDC
                return "edc"
        except ValueError:
            pass
    
    # Use note concentration as a fallback indicator
    # Extraits typically have higher concentration of base notes
    if row.get("base_notes") and isinstance(row.get("base_notes"), str):
        base_notes_count = len(row["base_notes"].split(","))
        if base_notes_count > 10:  # Significant base note presence suggests higher concentration
            return "parfum"
        elif base_notes_count > 7:
            return "edp"
    
    return None


def _get_longevity_score(row: dict) -> int:
    """Maps fragrance concentration to a 1-3 scale:
    1: Eau de Toilette/Cologne (EDT/EDC) - lighter concentration
    2: Eau de Parfum (EDP) - medium concentration
    3: Extrait/Parfum - highest concentration
    
    Also considers longevity ratings if available and note composition.
    """
    # First check explicit concentration
    conc = _parse_concentration(row)
    
    # If we have an explicit longevity rating
    if isinstance(row.get("longevity"), (str, int, float)):
        try:
            # Convert to string and normalize
            longevity_str = str(row["longevity"]).lower()
            # Check for descriptive terms
            if any(term in longevity_str for term in ["very long", "eternal", "excellent", "high"]):
                return 3
            elif any(term in longevity_str for term in ["moderate", "medium", "average"]):
                return 2
            elif any(term in longevity_str for term in ["poor", "low", "weak", "short"]):
                return 1
            
            # Check for numeric scales (e.g., 1-5, 1-10)
            if re.search(r'^[1-9](?:\.[0-9])?$', longevity_str.strip()):
                value = float(longevity_str.strip())
                # Assuming a 1-5 scale
                if value >= 4.0:
                    return 3
                elif value >= 2.5:
                    return 2
                else:
                    return 1
        except (ValueError, TypeError):
            pass  # If parsing fails, continue to next method
    
    # If we have a concentration classification
    if conc in ("extrait", "parfum"):
        return 3  # Highest concentration
    if conc in ("edp"):
        return 2  # Medium concentration
    if conc in ("edt", "edc"):
        return 1  # Lighter concentration
    
    # If we have sillage as an indicator (often correlates with longevity)
    if isinstance(row.get("sillage"), str):
        sillage_str = row["sillage"].lower()
        if any(term in sillage_str for term in ["enormous", "strong", "heavy", "high"]):
            return 3
        elif any(term in sillage_str for term in ["moderate", "medium", "average"]):
            return 2
        elif any(term in sillage_str for term in ["subtle", "soft", "low", "intimate", "weak"]):
            return 1
    
    # Base notes presence can be an indicator
    if isinstance(row.get("base_notes"), str) and isinstance(row.get("top_notes"), str):
        base_notes = len(row["base_notes"].split(","))
        top_notes = len(row["top_notes"].split(","))
        base_ratio = base_notes / (base_notes + top_notes) if (base_notes + top_notes) > 0 else 0
        
        # Higher ratio of base to top notes often indicates longer lasting fragrances
        if base_ratio > 0.6:
            return 3
        elif base_ratio > 0.4:
            return 2
            
    # Default to medium if we can't determine
    return 2

def _binary_longevity_weight(row: dict) -> float:
    conc = _parse_concentration(row)
    if conc in ("extrait", "parfum", "edp"):
        return 1.0
    if conc in ("edt", "edc"):
        return 0.0
    return 0.0


def _map_commonality_peak(
    commonality_preference_1_to_5: int, c_min: float, c_max: float
) -> float:
    pref = max(1, min(5, int(commonality_preference_1_to_5)))
    # linear map 1..5 → [c_min, c_max]
    t = (pref - 1) / 4.0
    return c_min + t * (c_max - c_min)


def _map_commonality_peak_index(
    commonality_preference_1_to_5: int, index_min: float, index_max: float
) -> float:
    """Map commonality preference to DataFrame index position for popularity-based weighting.
    
    Args:
        commonality_preference_1_to_5: User preference from 1 (niche) to 5 (popular)
        index_min: Minimum index (usually 0)
        index_max: Maximum index (usually len(df) - 1)
        
    Returns:
        Target index position for Gaussian centering
        - preference 1 (niche) -> center toward higher indices
        - preference 5 (popular) -> center toward lower indices
    """
    pref = max(1, min(5, int(commonality_preference_1_to_5)))
    # Invert the mapping: 1->high index, 5->low index
    # linear map 1..5 → [index_max, index_min]
    t = (pref - 1) / 4.0
    return index_max - t * (index_max - index_min)


def _gaussian_commonality_weight(c_p: float, m_target: float, sigma: float) -> float:
    if np.isnan(c_p):
        return 0.0
    val = np.exp(-((c_p - m_target) ** 2) / (2.0 * (sigma**2)))
    # already in (0,1]; clip for safety
    return float(np.clip(val, 0.0, 1.0))


def recommend_with_weighted_signals(
    preferred_notes: list[str] | None,
    preferred_accords: list[str] | None,
    dry_down_notes: list[str] | None = None,
    df: pd.DataFrame = None,
    mapping: dict = None,
    top_n: int = 10,
    weights: dict | None = None,
    commonality_preference_1_to_5: int = 3,
    fuzzy_threshold: int = 85,
    owned_perfumes: list[str] | None = None,
):
    """Rank fragrances using your weighted formula with fuzzy matching.

    S_total = wA*S_accord + wN*S_notes + wC*w_comm
    defaults: wA=0.6, wN=0.2, wC=0.2
    w_comm derived from ratings counts via Gaussian bump centered at preference peak.

    If preferred_accords is provided, S_accord is computed using definitional/common-partner
    note evidence with layer weights and coverage bonuses rather than plain cosine.
    """
    if weights is None:
        weights = {"accord": 0.6, "notes": 0.2, "comm": 0.2}

    # Early return if no meaningful preferences provided
    # (no notes, no accords, no owned perfumes to extract from)
    if (not preferred_notes and not preferred_accords and not owned_perfumes):
        return []
    
    # Prepare spaces
    all_notes = extract_all_notes(df)
    all_accords = sorted(list(mapping.keys()))
    
    # Process owned perfumes if provided (alternative to explicit notes only)
    # Note: owned perfumes extraction only extracts notes, not accords
    if owned_perfumes and not preferred_notes:
        extracted_data = extract_notes_from_perfumes(owned_perfumes, df)
        
        # If no explicit notes were provided, use extracted ones
        if not preferred_notes:
            # Prioritize top notes, then middle, then base if we need to limit
            all_extracted_notes = []
            all_extracted_notes.extend(extracted_data["top_notes"])
            all_extracted_notes.extend(extracted_data["middle_notes"])
            all_extracted_notes.extend(extracted_data["base_notes"])
            
            # Use up to 10 notes for recommendation
            preferred_notes = all_extracted_notes[:10]
            
        # If no dry_down_notes were specified, use the extracted base notes
        if not dry_down_notes:
            dry_down_notes = extracted_data["base_notes"][:3]
    
    # Final check: after processing owned perfumes, if still no preferences, return empty
    if (not preferred_notes and not preferred_accords):
        return []

    # Build pseudo vectors
    # Ensure dry_down_notes is limited to 3 notes maximum
    limited_dry_down = (dry_down_notes or [])[:3]
    
    pseudo_fragrance = {
        "top_notes": ", ".join([n for n in preferred_notes if n not in limited_dry_down]) if preferred_notes else "",
        "middle_notes": "",
        "base_notes": ", ".join(limited_dry_down) if limited_dry_down else "",
        "main_accords": ", ".join(preferred_accords) if preferred_accords else "",
    }
    pseudo_note_vec = create_note_vector(
        pseudo_fragrance, all_notes, fuzzy_threshold=fuzzy_threshold
    ).reshape(1, -1)
    pseudo_accord_vec = create_accord_vector(
        pseudo_fragrance, mapping, all_accords, fuzzy_threshold=fuzzy_threshold
    ).reshape(1, -1)

    # Use DataFrame index for popularity-based commonality weighting
    # Lower indices (0, 1, 2...) = more popular perfumes
    # Higher indices = more niche perfumes
    df_length = len(df)
    index_min = 0.0
    index_max = float(df_length - 1) if df_length > 1 else 1.0
    
    # Map commonality preference to target index position
    # preference 1 (niche) -> center toward higher indices (more niche)
    # preference 5 (popular) -> center toward lower indices (more popular)
    m_target = _map_commonality_peak_index(commonality_preference_1_to_5, index_min, index_max)
    sigma = (index_max - index_min) / 6.0
    sigma = max(sigma, 1.0)

    results = []
    
    # Create a set of perfumes to exclude (automatically exclude owned perfumes)
    excluded_perfumes = set()
    if owned_perfumes:
        excluded_perfumes = {name.lower() for name in owned_perfumes}

    # ---------- Accord evidence helpers ----------
    layer_weights = {
        "base_notes": 1.0,
        "middle_notes": 0.7,
        "top_notes": 0.5,
    }
    definitional_weight = 1.0
    partner_weight = 0.5
    stated_accord_boost = 0.6  # if accord explicitly listed in main_accords
    coverage_threshold = 0.5  # threshold to count an accord as "present"
    coverage_bonus_map = {2: 0.15, 3: 0.35}

    def _normalized_token_list(fr: dict, col: str) -> list[str]:
        raw = fr.get(col)
        if isinstance(raw, str):
            return [normalize_note(n) for n in raw.split(",") if normalize_note(n)]
        return []

    def _match_any(token: str, candidates: list[str]) -> bool:
        if not token:
            return False
        for cand in candidates:
            if not cand:
                continue
            if token in cand or cand in token:
                return True
            if _fuzzy_ratio(token, cand) >= fuzzy_threshold:
                return True
        return False

    def _accord_evidence_score(fr: dict, accord: str) -> float:
        """Compute [0,1] evidence of a single accord from this fragrance.
        Combines layer-weighted matches on definitional and partner notes with a stated-accord boost.
        """
        if accord not in mapping:
            return 0.0
        definitional = [
            normalize_note(n) for n in mapping[accord].get("definitional_notes", [])
        ]
        partners = [
            normalize_note(n) for n in mapping[accord].get("common_partners", [])
        ]

        # Layer-weighted proportion of fragrance notes that tie to this accord
        total_layer_mass = 0.0
        matched_mass = 0.0
        for col, lw in layer_weights.items():
            tokens = _normalized_token_list(fr, col)
            if not tokens:
                continue
            total_layer_mass += lw * len(tokens)
            for tok in tokens:
                # definitional first
                if _match_any(tok, definitional):
                    matched_mass += lw * definitional_weight
                    continue
                # then partners
                if _match_any(tok, partners):
                    matched_mass += lw * partner_weight

        prop = (matched_mass / total_layer_mass) if total_layer_mass > 0 else 0.0

        # Stated accord boost if explicitly present
        stated = 0.0
        if isinstance(fr.get("main_accords"), str):
            if accord in [a.strip().lower() for a in fr["main_accords"].split(",")]:
                stated = stated_accord_boost

        return float(np.clip(max(prop, stated), 0.0, 1.0))

    def _desired_accords_score(fr: dict, desired: list[str]) -> tuple[float, dict]:
        if not desired:
            return 0.0, {}
        per_accord = {}
        for a in desired:
            a_norm = a.strip().lower()
            per_accord[a_norm] = _accord_evidence_score(fr, a_norm)
        vals = list(per_accord.values())
        mean_v = float(np.mean(vals)) if vals else 0.0
        max_v = float(np.max(vals)) if vals else 0.0
        present = sum(1 for v in vals if v >= coverage_threshold)
        coverage_bonus = coverage_bonus_map.get(present, 0.0)
        s = float(np.clip(0.5 * mean_v + 0.5 * max_v + coverage_bonus, 0.0, 1.0))
        return s, per_accord

    for row_index, row in df.iterrows():
        # Skip incomplete entries - filter out null values in key fields
        if pd.isna(row.get("main_accords")) or pd.isna(row.get("name")) or pd.isna(row.get("by")):
            continue
            
        # Skip perfumes that should be excluded
        if row.get("name") and isinstance(row["name"], str) and row["name"].lower() in excluded_perfumes:
            continue
        # Vectors
        row_note_vec = create_note_vector(
            row, all_notes, fuzzy_threshold=fuzzy_threshold
        ).reshape(1, -1)
        row_accord_vec = create_accord_vector(
            row, mapping, all_accords, fuzzy_threshold=fuzzy_threshold
        ).reshape(1, -1)

        # Component scores
        s_notes = (
            float(cosine_similarity(pseudo_note_vec, row_note_vec)[0][0])
            if preferred_notes
            else 0.0
        )
        if preferred_accords:
            s_accord, per_accord_scores = _desired_accords_score(row, preferred_accords)
        else:
            s_accord = float(cosine_similarity(pseudo_accord_vec, row_accord_vec)[0][0])
            per_accord_scores = {}
        # Use DataFrame index position as popularity indicator
        # Lower indices = more popular, higher indices = more niche
        c_p = float(row_index)
        w_comm = _gaussian_commonality_weight(c_p, m_target, sigma)

        s_total = (
            weights["accord"] * s_accord
            + weights["notes"] * s_notes
            + weights["comm"] * w_comm
        )
        
        # Add the actual user rating to the results
        user_rating = _parse_ratings_score(row.get("total_rating"))

        # Handle NaN values for notes fields
        top_notes = row.get("top_notes")
        middle_notes = row.get("middle_notes")
        base_notes = row.get("base_notes")
        sex = row.get("sex")
        main_accords = row.get("main_accords")

        # Convert NaN to empty string for Pydantic validation
        if pd.isna(top_notes):
            top_notes = ""
        if pd.isna(middle_notes):
            middle_notes = ""
        if pd.isna(base_notes):
            base_notes = ""
        if pd.isna(sex):
            sex = ""
        if pd.isna(main_accords):
            main_accords = ""

        results.append(
            {
                "name": row["name"],
                "brand": row["by"],
                "sex": sex,
                "main_accords": main_accords,
                "top_notes": top_notes,
                "middle_notes": middle_notes,
                "base_notes": base_notes,
                "total_rating": row.get("total_rating"),
                "score_total": round(s_total, 6),
                "score_accord": round(s_accord, 6),
                "score_notes": round(s_notes, 6),
                "user_rating": user_rating,  # Add the parsed user rating
                "w_comm": round(w_comm, 6),
                "per_accord_scores": per_accord_scores,
                "longevity": _get_longevity_score(row),
            }
        )

    # Sort by total score desc
    results.sort(key=lambda r: r["score_total"], reverse=True)
    return results[:top_n]

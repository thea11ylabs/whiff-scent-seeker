"""
Core Fragrance Operations

Consolidates all the business logic for fragrance operations:
- Recommendation engine
- Longevity detection  
- Link generation
- Brand and perfume filtering

This eliminates duplication between main.py and all serverless functions.
"""

import os
import re
import pandas as pd
from typing import List, Dict, Optional, Any

try:
    from app.recommender.fragrance_recommender import (
        recommend_with_weighted_signals,
        _get_longevity_score,
        _parse_ratings_score
    )
except ImportError:
    import sys
    sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
    from app.recommender.fragrance_recommender import (
        recommend_with_weighted_signals,
        _get_longevity_score,
        _parse_ratings_score
    )


def generate_perfume_link(name: str, brand: str, existing_link: Optional[str] = None) -> str:
    """
    Generate or return perfume link with priority:
    1. Existing link (FragranceNet/Parfumo)
    2. Fragrantica fallback
    """
    if existing_link and existing_link.strip() and existing_link != 'nan':
        return existing_link.strip()
    
    # Generate Fragrantica fallback link
    brand_slug = brand.lower().replace(" ", "-").replace("&", "and")
    name_slug = name.lower().replace(" ", "-").replace("&", "and")
    # Remove concentration suffixes from URL
    name_slug = name_slug.replace("-edt", "").replace("-edp", "").replace("-parfum", "").strip("-")
    
    return f"https://www.fragrantica.com/perfume/{brand_slug}/{name_slug}.html"


def detect_longevity_comprehensive(row: Dict[str, Any]) -> int:
    """
    Comprehensive longevity detection using the advanced logic from fragrance_recommender.
    Returns: 1=EDT, 2=EDP, 3=Parfum/Extrait
    """
    return _get_longevity_score(row)


def detect_longevity_simple(name: str) -> int:
    """
    Simple longevity detection based on name patterns (faster for serverless).
    Returns: 1=EDT, 2=EDP, 3=Parfum/Extrait
    """
    name_lower = name.lower()
    
    if re.search(r'\bedt\b|toilette', name_lower):
        return 1
    elif re.search(r'\bparfum\b|\bextrait\b|intense|elixir', name_lower):
        return 3
    elif re.search(r'\bedp\b|eau de parfum', name_lower):
        return 2
    else:
        return 2  # Default to EDP


def apply_longevity_filter(results: List[Dict], longevity_filter: str, use_simple: bool = False) -> List[Dict]:
    """
    Apply longevity filtering to recommendation results.
    
    Args:
        results: List of recommendation results
        longevity_filter: "any", "edt", "edp", "extrait"
        use_simple: Use simple detection (faster) vs comprehensive (more accurate)
    """
    if longevity_filter == "any":
        return results
    
    target_longevity = {"edt": 1, "edp": 2, "extrait": 3}[longevity_filter]
    
    # Apply longevity detection to all results
    for result in results:
        if use_simple:
            result["longevity"] = detect_longevity_simple(result.get("name", ""))
        else:
            result["longevity"] = detect_longevity_comprehensive(result)
    
    # Filter by target longevity
    filtered = [r for r in results if r["longevity"] == target_longevity]
    
    # If we don't have enough results and user wants rare types, accept what we have
    min_results = 3
    if len(filtered) >= min_results or longevity_filter in ["edt", "extrait"]:
        return filtered
    
    # Otherwise return all results to ensure we have recommendations
    return results


def add_links_to_results(results: List[Dict], original_df: pd.DataFrame) -> List[Dict]:
    """
    Add proper links to recommendation results by looking up original data.
    """
    for result in results:
        name = result.get('name', '').lower()
        brand = result.get('brand', '').lower()
        
        # Find matching row in original dataframe
        matching_rows = original_df[
            (original_df['name'].str.lower() == name) &
            (original_df['by'].str.lower() == brand)
        ]
        
        if not matching_rows.empty:
            row = matching_rows.iloc[0]
            
            # Priority: FragranceNet > Parfumo > Fragrantica fallback
            if 'link' in row and pd.notna(row['link']) and str(row['link']).strip():
                result["link"] = str(row['link']).strip()
            elif 'matched_parfumo_url' in row and pd.notna(row['matched_parfumo_url']) and str(row['matched_parfumo_url']).strip():
                result["link"] = str(row['matched_parfumo_url']).strip()
            else:
                result["link"] = generate_perfume_link(
                    result.get("name", ""), 
                    result.get("brand", "")
                )
        else:
            # No matching row found, use fallback
            result["link"] = generate_perfume_link(
                result.get("name", ""), 
                result.get("brand", "")
            )
    
    return results


def remove_duplicate_results(results: List[Dict]) -> List[Dict]:
    """Remove duplicate results based on name+brand combination."""
    seen = set()
    unique_results = []
    
    for result in results:
        key = f"{result.get('name', '').lower()}_{result.get('brand', '').lower()}"
        if key not in seen:
            seen.add(key)
            unique_results.append(result)
    
    return unique_results


def clean_production_scores(results: List[Dict]) -> List[Dict]:
    """Remove debug scores in production environment."""
    if os.getenv("VERCEL_ENV") == "production":
        for result in results:
            result.pop("score_accord", None)
            result.pop("score_notes", None)
    return results


def filter_valid_perfumes(df: pd.DataFrame) -> pd.DataFrame:
    """
    Filter out perfumes with invalid/NaN essential data upfront.
    This prevents NaN values from even reaching the recommendation engine.
    """
    # Essential fields that must not be NaN/empty
    essential_fields = ['name', 'by']  # name and brand are absolutely required
    
    # Filter out rows with NaN essential fields
    valid_df = df.dropna(subset=essential_fields)
    
    # Filter out empty strings in essential fields
    for field in essential_fields:
        valid_df = valid_df[valid_df[field].str.strip() != '']
    
    # Filter out rows where name or brand are just 'nan' strings
    valid_df = valid_df[~valid_df['name'].str.lower().eq('nan')]
    valid_df = valid_df[~valid_df['by'].str.lower().eq('nan')]
    
    return valid_df


def get_recommendations(
    preferred_notes: List[str],
    preferred_accords: List[str],
    dry_down_notes: List[str],
    df: pd.DataFrame,
    mapping: Dict,
    top_n: int,
    commonality: int,
    longevity_filter: str = "any",
    owned_perfumes: List[str] = None,
    use_simple_longevity: bool = False
) -> List[Dict]:
    """
    Main recommendation function that consolidates all the logic.
    
    Returns exactly top_n recommendations if scores > 0 exist, otherwise empty list.
    NO post-recommendation filtering that could reduce the count.
    """
    # Filter out invalid perfumes BEFORE recommendation
    clean_df = filter_valid_perfumes(df)
    
    # Use the proven recommendation engine from fragrance_recommender
    # Request exactly the number of results requested by the user
    raw_results = recommend_with_weighted_signals(
        preferred_notes=preferred_notes,
        preferred_accords=preferred_accords,
        dry_down_notes=dry_down_notes[:3],  # Limit to 3 dry down notes
        df=clean_df,  # Use pre-filtered clean data
        mapping=mapping,
        top_n=top_n,  # Request exactly what the user asked for
        commonality_preference_1_to_5=commonality,
        owned_perfumes=owned_perfumes or []
    )
    
    # CRITICAL: Filter out results with score <= 0 FIRST
    valid_results = [
        result for result in raw_results 
        if result.get('score_total', 0) > 0
    ]
    
    # If no valid scores, return empty list (don't recommend anything)
    if not valid_results:
        return []
    
    # Apply minimal processing without reducing count
    # Add proper links from original dataset
    valid_results = add_links_to_results(valid_results, clean_df)
    
    # Clean debug scores in production
    valid_results = clean_production_scores(valid_results)
    
    # Apply longevity filter ONLY if we have enough results to maintain count
    if longevity_filter != "any":
        filtered_by_longevity = apply_longevity_filter(
            valid_results, longevity_filter, use_simple_longevity
        )
        # Only use longevity filtered results if we still have at least top_n results
        # This ensures we never return fewer than requested due to longevity filtering
        if len(filtered_by_longevity) >= top_n:
            valid_results = filtered_by_longevity
        # If longevity filtering would reduce results below top_n, keep all results
    
    # Return exactly top_n results (guaranteed to have score > 0)
    return valid_results[:top_n]


def filter_brands_by_query(brands: List[Dict], query: str, limit: int = 50) -> List[Dict]:
    """
    Filter brands by search query with relevance sorting.
    """
    if not query or not query.strip():
        return brands[:limit]
    
    query_lower = query.strip().lower()
    
    # Separate starts-with and contains matches for relevance
    starts_with = [
        brand for brand in brands 
        if brand["name"].lower().startswith(query_lower)
    ]
    
    contains = [
        brand for brand in brands 
        if not brand["name"].lower().startswith(query_lower) 
        and query_lower in brand["name"].lower()
    ]
    
    # Sort by relevance: starts-with first (by count desc), then contains (by count desc)
    starts_with.sort(key=lambda x: -x["count"])
    contains.sort(key=lambda x: -x["count"])
    
    return (starts_with + contains)[:limit]


def validate_recommendation_request(request_data: Dict) -> Optional[str]:
    """
    Validate recommendation request data.
    Returns error message if invalid, None if valid.
    """
    gender = request_data.get('gender', 'women')
    if gender not in ['women', 'men']:
        return "Invalid gender. Must be 'women' or 'men'"
    
    preferred_accords = request_data.get('preferred_accords', [])
    preferred_notes = request_data.get('preferred_notes', [])
    owned_perfumes = request_data.get('owned_perfumes', [])
    
    if not (preferred_accords or preferred_notes or owned_perfumes):
        return "Please provide at least one preference (accords, notes, or owned perfumes)"
    
    commonality = request_data.get('commonality', 3)
    if not isinstance(commonality, int) or commonality < 1 or commonality > 5:
        return "Commonality must be an integer between 1 and 5"
    
    top_n = request_data.get('top_n', 5)
    if not isinstance(top_n, int) or top_n < 1 or top_n > 20:
        return "top_n must be an integer between 1 and 20"
    
    longevity = request_data.get('longevity', 'any')
    if longevity not in ['any', 'edt', 'edp', 'extrait']:
        return "Invalid longevity. Must be one of: any, edt, edp, extrait"
    
    return None


def format_recommendation_result(result: Dict) -> Dict:
    """
    Format a single recommendation result to match the API schema.
    Handles NaN values and ensures all fields are properly typed.
    """
    # Handle NaN values by converting to empty strings or None
    def clean_field(value):
        if pd.isna(value) or value == 'nan' or value is None:
            return None
        return str(value) if not isinstance(value, (int, float)) else value
    
    return {
        "name": clean_field(result.get("name", "")),
        "brand": clean_field(result.get("brand", "")),
        "sex": clean_field(result.get("sex")),
        "main_accords": clean_field(result.get("main_accords")),
        "top_notes": clean_field(result.get("top_notes")),
        "middle_notes": clean_field(result.get("middle_notes")),
        "base_notes": clean_field(result.get("base_notes")),
        "total_rating": clean_field(result.get("total_rating")),
        "score_total": float(result.get("score_total", 0.0)),
        "score_accord": result.get("score_accord"),
        "score_notes": result.get("score_notes"),
        "user_rating": float(result.get("user_rating", 0.0)),
        "w_comm": float(result.get("w_comm", 0.0)),
        "w_long": result.get("w_long"),
        "longevity": result.get("longevity"),
        "link": clean_field(result.get("link"))
    }

from __future__ import annotations

import os
from typing import List, Literal, Optional, Generator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from contextlib import asynccontextmanager

import pandas as pd
app = FastAPI(title="Whiff API", version="1.0.0")

# Import project utilities
try:
    from app.recommender.fragrance_recommender import (
        load_relational_mapping,
        extract_all_notes,
        recommend_with_weighted_signals,
    )
except ImportError:
    # Fallback for serverless deployment
    import sys
    import os
    sys.path.insert(0, os.path.dirname(__file__))
    from app.recommender.fragrance_recommender import (
        load_relational_mapping,
        extract_all_notes,
        recommend_with_weighted_signals,
    )


class OptionsResponse(BaseModel):
    gender: Literal["women", "men"]
    accords: List[str]
    notes: List[str]
    perfume_names: List[str]


class RecommendRequest(BaseModel):
    gender: Literal["women", "men"]
    preferred_accords: List[str] = Field(default_factory=list)
    preferred_notes: List[str] = Field(default_factory=list)
    dry_down_notes: List[str] = Field(default_factory=list)
    # 1..5 where 1 = niche/rare, 5 = popular
    commonality: int = Field(ge=1, le=5, default=3)
    # longevity filtering by concentration type
    longevity: Literal["any", "edt", "edp", "extrait"] = "any"
    top_n: int = Field(default=5, ge=1, le=20)
    # Optional fields for enhanced filtering
    specific_perfume: Optional[str] = None
    owned_perfumes: List[str] = Field(default_factory=list)
    exclude_perfumes: List[str] = Field(default_factory=list)
    price_range: Optional[Literal["budget", "mid-range", "luxury"]] = None


class RecommendItem(BaseModel):
    name: str
    brand: str
    sex: Optional[str] = None
    main_accords: Optional[str] = None
    top_notes: Optional[str] = None
    middle_notes: Optional[str] = None
    base_notes: Optional[str] = None
    total_rating: Optional[str] = None
    score_total: float
    score_accord: float
    score_notes: float
    rating_score: float = 0.0  # The actual numeric rating (e.g., 6.8)
    w_comm: float
    w_long: Optional[float] = None
    longevity: Optional[int] = None  # 1=EDT, 2=EDP, 3=Parfum/Extrait
    link: Optional[str] = None


class RecommendResponse(BaseModel):
    gender: Literal["women", "men"]
    results: List[RecommendItem]


def _csv_path(filename: str) -> str:
    # Allow override via env vars
    root = os.environ.get("WNIFF_DATA_DIR", os.getcwd())
    path = os.path.join(root, filename)
    if not os.path.exists(path):
        # Try relative to project root (go up one level from backend/)
        alt = os.path.join(os.path.dirname(os.path.dirname(os.getcwd())), filename)
        if os.path.exists(alt):
            return alt
        # Try going up one more level if we're in a subdirectory
        alt2 = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(os.getcwd()))), filename
        )
        if os.path.exists(alt2):
            return alt2
        # Try looking in the project root directory
        project_root = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "..")
        )
        alt3 = os.path.join(project_root, filename)
        if os.path.exists(alt3):
            return alt3
    return path


WOMEN_CSV = _csv_path("women_sellers_with_full_details_final.csv")
MEN_CSV = _csv_path("male_sellers_with_full_details_final.csv")
MAPPING_FILE = os.path.join(os.path.dirname(__file__), "recommender/relational_mapping.py")


# CORS for local dev frontend (Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*",  # relax during local development
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# In-memory state
_df_women: Optional[pd.DataFrame] = None
_df_men: Optional[pd.DataFrame] = None
_mapping: Optional[dict] = None


@asynccontextmanager
def _startup() -> Generator[None, None, None]:
    global _df_women, _df_men, _mapping
    try:
        if not os.path.exists(WOMEN_CSV) or not os.path.exists(MEN_CSV):
            # Defer file existence errors to endpoint time with helpful message
            pass
        else:
            _df_women = pd.read_csv(WOMEN_CSV)
            _df_men = pd.read_csv(MEN_CSV)
            
            # Filter out rows with null main_accords and other key fields
            _df_women = _df_women.dropna(subset=['main_accords', 'name', 'by'])
            _df_men = _df_men.dropna(subset=['main_accords', 'name', 'by'])
            
            print(f"Loaded and filtered {len(_df_women)} women's fragrances and {len(_df_men)} men's fragrances")
    except Exception as exc:
        # Keep running; endpoints will surface errors
        print(f"Failed loading CSVs: {exc}")

    try:
        _mapping = load_relational_mapping(MAPPING_FILE)
    except Exception as exc:
        print(f"Failed loading mapping: {exc}")
    yield


@app.get("/health")
def health():
    return {
        "status": "ok",
        "women_csv_exists": os.path.exists(WOMEN_CSV),
        "men_csv_exists": os.path.exists(MEN_CSV),
        "mapping_loaded": bool(_mapping),
    }

@app.get("/test")
def test():
    return {"message": "API is working!"}
    
@app.options("/test")
def test_options():
    return {"message": "OPTIONS request successful!"}

@app.options("/options")
def options_preflight():
    return {
        "message": "OPTIONS preflight successful!",
        "allowed_methods": ["GET", "OPTIONS"],
        "allowed_headers": ["Content-Type", "Authorization"]
    }


def _get_df(gender: Literal["women", "men"]) -> pd.DataFrame:
    if gender == "women":
        if _df_women is None:
            if not os.path.exists(WOMEN_CSV):
                raise HTTPException(
                    status_code=500, detail=f"Missing dataset: {WOMEN_CSV}"
                )
            df = pd.read_csv(WOMEN_CSV)
            # Filter out rows with null main_accords and other key fields
            return df.dropna(subset=['main_accords', 'name', 'by'])
        return _df_women
    else:
        if _df_men is None:
            if not os.path.exists(MEN_CSV):
                raise HTTPException(
                    status_code=500, detail=f"Missing dataset: {MEN_CSV}"
                )
            df = pd.read_csv(MEN_CSV)
            # Filter out rows with null main_accords and other key fields
            return df.dropna(subset=['main_accords', 'name', 'by'])
        return _df_men


@app.get("/options", response_model=OptionsResponse)
def get_options(gender: Literal["women", "men"] = "women"):
    if not _mapping:
        raise HTTPException(status_code=500, detail="Accord mapping not loaded")

    df = _get_df(gender)
    # Accords from main_accords unique tokens
    accords_set: set[str] = set()
    col = df.get("main_accords")
    if col is not None:
        for val in col.astype(str).fillna(""):
            if not isinstance(val, str) or not val:
                continue
            for token in val.split(","):
                tok = token.strip().lower()
                if tok:
                    accords_set.add(tok)

    # Notes using existing helper (normalized)
    notes = extract_all_notes(df)
    
    # Extract perfume names for search functionality
    perfume_names = []
    name_col = df.get("name")
    if name_col is not None:
        perfume_names = name_col.dropna().unique().tolist()
        perfume_names = sorted([name for name in perfume_names if isinstance(name, str) and name.strip()])

    return OptionsResponse(
        gender=gender, accords=sorted(list(accords_set)), notes=notes, perfume_names=perfume_names
    )


@app.post("/recommend", response_model=RecommendResponse)
def recommend(req: RecommendRequest):
    if not _mapping:
        raise HTTPException(status_code=500, detail="Accord mapping not loaded")

    df = _get_df(req.gender)
    preferred_accords = req.preferred_accords or []
    preferred_notes = req.preferred_notes or []
    dry_down_notes = req.dry_down_notes or []
    # Ensure dry_down_notes is limited to 3 max on the server side
    dry_down_notes = dry_down_notes[:3]

    # Allow owned_perfumes as an alternative to accords/notes
    if not preferred_accords and not preferred_notes and not req.owned_perfumes:
        raise HTTPException(
            status_code=400, detail="Provide at least one accord, note, or owned perfume"
        )

    try:
        results = recommend_with_weighted_signals(
            preferred_notes=preferred_notes,
            preferred_accords=preferred_accords,
            dry_down_notes=dry_down_notes,
            df=df,
            mapping=_mapping,
            top_n=max(req.top_n * 2, 10),  # Get more results for filtering
            commonality_preference_1_to_5=req.commonality,
            owned_perfumes=req.owned_perfumes,
            exclude_perfumes=req.exclude_perfumes,
        )
        
        # Apply longevity filtering if specified
        if req.longevity != "any":
            longevity_mapping = {"edt": 1, "edp": 2, "extrait": 3}
            target_longevity = longevity_mapping.get(req.longevity)
            if target_longevity:
                # Add longevity field based on name patterns or default to EDP
                for r in results:
                    name = r.get("name", "").lower()
                    if "edt" in name or "toilette" in name:
                        r["longevity"] = 1
                    elif "parfum" in name or "extrait" in name:
                        r["longevity"] = 3
                    else:
                        r["longevity"] = 2  # Default to EDP
                
                # Filter by longevity preference
                results = [r for r in results if r.get("longevity") == target_longevity]
        else:
            # Add longevity field for display
            for r in results:
                name = r.get("name", "").lower()
                if "edt" in name or "toilette" in name:
                    r["longevity"] = 1
                elif "parfum" in name or "extrait" in name:
                    r["longevity"] = 3
                else:
                    r["longevity"] = 2  # Default to EDP
        
        # Apply price filtering if specified
        if req.price_range:
            # Simulate price filtering based on brand reputation and popularity
            # In a real implementation, you'd have actual price data
            filtered_results = []
            for r in results:
                brand = r.get("brand", "").lower()
                total_rating = r.get("total_rating", "0")
                
                # Simple heuristic: popular brands with high ratings are more expensive
                try:
                    rating = float(total_rating) if total_rating else 3.0
                except (ValueError, TypeError):
                    rating = 3.0
                
                # Categorize based on brand and rating heuristics
                luxury_brands = ["tom ford", "creed", "maison margiela", "byredo", "le labo", "amouage"]
                mid_range_brands = ["versace", "armani", "chanel", "dior", "prada", "gucci"]
                
                is_luxury = any(luxury_brand in brand for luxury_brand in luxury_brands) or rating > 4.2
                is_mid_range = any(mid_brand in brand for mid_brand in mid_range_brands) or (3.8 <= rating <= 4.2)
                is_budget = rating < 3.8 and not is_luxury and not is_mid_range
                
                if req.price_range == "luxury" and is_luxury:
                    filtered_results.append(r)
                elif req.price_range == "mid-range" and is_mid_range:
                    filtered_results.append(r)
                elif req.price_range == "budget" and is_budget:
                    filtered_results.append(r)
                elif req.price_range is None:
                    filtered_results.append(r)
            
            results = filtered_results
            
        # Filter out excluded perfumes
        if req.exclude_perfumes:
            exclude_names = [name.lower() for name in req.exclude_perfumes]
            results = [
                r for r in results 
                if r.get("name", "").lower() not in exclude_names
            ]
            
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Recommendation failed: {exc}")

    # Longevity re-rank removed; already sorted by score_total

    # Remove duplicates based on name + brand combination
    seen_perfumes = set()
    unique_results = []
    for r in results:
        perfume_key = f"{r.get('name', '').lower().strip()}_{r.get('brand', '').lower().strip()}"
        if perfume_key not in seen_perfumes:
            seen_perfumes.add(perfume_key)
            unique_results.append(r)
    
    # Trim to requested top_n after removing duplicates
    trimmed = unique_results[: req.top_n]

    # Generate perfume links (without adding concentration suffixes)
    for r in trimmed:
        name = r["name"]
        # Generate perfume links based on brand and name
        brand_slug = r["brand"].lower().replace(" ", "-")
        name_slug = name.lower().replace(" ", "-")
        # Remove concentration suffixes from URL slug
        for suffix in ["-edt", "-edp", "-parfum", "-extrait-de-parfum"]:
            name_slug = name_slug.replace(suffix, "")
        name_slug = name_slug.strip("-")
        r["link"] = f"https://www.fragrantica.com/perfume/{brand_slug}/{name_slug}.html"

    return RecommendResponse(
        gender=req.gender, results=[RecommendItem(**r) for r in trimmed]
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

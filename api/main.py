import os
from typing import List, Literal, Optional, AsyncGenerator
from contextlib import asynccontextmanager
from functools import lru_cache
import re

import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Import project utilities
try:
    from app.recommender.fragrance_recommender import (
        load_relational_mapping,
        extract_all_notes,
        recommend_with_weighted_signals,
    )
except ImportError:
    import sys
    sys.path.insert(0, os.path.dirname(__file__))
    from app.recommender.fragrance_recommender import (
        load_relational_mapping,
        extract_all_notes,
        recommend_with_weighted_signals,
    )

# Global state
_data = {"women": None, "men": None, "mapping": None}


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
    owned_perfumes: List[str] = Field(default_factory=list, description="Perfumes user owns (automatically excluded from results)")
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
    score_accord: Optional[float] = None
    score_notes: Optional[float] = None
    user_rating: float = 0.0  # The actual numeric user rating (e.g., 6.8)
    w_comm: float
    w_long: Optional[float] = None
    longevity: Optional[int] = None  # 1=EDT, 2=EDP, 3=Parfum/Extrait
    link: Optional[str] = None


class RecommendResponse(BaseModel):
    gender: Literal["women", "men"]
    results: List[RecommendItem]


class BrandItem(BaseModel):
    name: str
    count: int


class BrandsResponse(BaseModel):
    brands: List[BrandItem]
    total: int
    query: Optional[str] = None




def extract_brand_from_csv_data(df):
    """Extract brands directly from the 'by' column in CSV data"""
    brand_counts = {}
    
    for _, row in df.iterrows():
        brand_name = row.get('by')
        if isinstance(brand_name, str) and brand_name.strip():
            brand_name = brand_name.strip()
            brand_counts[brand_name] = brand_counts.get(brand_name, 0) + 1
    
    return brand_counts


@lru_cache(maxsize=1)
def get_all_brands():
    """Extract all brands from loaded CSV data using the 'by' column"""
    if _data["women"] is None or _data["men"] is None:
        return []
    
    brand_counts = {}
    
    # Process both datasets using the 'by' column directly
    for df in [_data["women"], _data["men"]]:
        df_brand_counts = extract_brand_from_csv_data(df)
        for brand, count in df_brand_counts.items():
            brand_counts[brand] = brand_counts.get(brand, 0) + count
    
    # Convert to sorted list
    brands = [BrandItem(name=brand, count=count) 
              for brand, count in brand_counts.items() if count > 0]
    brands.sort(key=lambda x: x.count, reverse=True)
    
    return brands


# File paths
APIdir = os.path.dirname(__file__)
WOMEN_CSV = os.path.join(APIdir, "women_sellers_with_full_details_final.csv")
MEN_CSV = os.path.join(APIdir, "male_sellers_with_full_details_final.csv")
MAPPING_FILE = os.path.join(APIdir, "app/recommender/relational_mapping.py")

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    try:
        _data["women"] = pd.read_csv(WOMEN_CSV, encoding='utf-8-sig').dropna(subset=['main_accords', 'name', 'by'])
        _data["men"] = pd.read_csv(MEN_CSV, encoding='utf-8-sig').dropna(subset=['main_accords', 'name', 'by'])
        _data["mapping"] = load_relational_mapping(MAPPING_FILE)
    except Exception as e:
        pass
    yield

app = FastAPI(title="Whiff API", version="1.0.0", lifespan=lifespan)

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


@app.get("/health")
def health():
    return {
        "status": "ok",
        "mapping_loaded": bool(_data["mapping"]),
        "data_loaded": (_data["women"] is not None and not _data["women"].empty) and (_data["men"] is not None and not _data["men"].empty)
    }


@app.get("/options", response_model=OptionsResponse)
def get_options(gender: Literal["women", "men"] = "women"):
    if not _data["mapping"]:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    df = _data[gender]
    if df is None:
        raise HTTPException(status_code=500, detail=f"{gender} data not loaded")
    
    # Filter to include both the specified gender and unisex perfumes
    # This ensures that when requesting "women" data, we get both women's and unisex perfumes
    # and when requesting "men" data, we get both men's and unisex perfumes
    if 'sex' in df.columns:
        filtered_df = df[df['sex'].isin([gender, 'unisex'])]
    else:
        # Fallback if 'sex' column doesn't exist
        filtered_df = df
    
    # Extract accords from filtered data
    accords_set = set()
    for val in filtered_df["main_accords"].astype(str).fillna(""):
        for token in val.split(","):
            tok = token.strip().lower()
            if tok:
                accords_set.add(tok)
    
    return OptionsResponse(
        gender=gender,
        accords=sorted(accords_set),
        notes=extract_all_notes(filtered_df),
        perfume_names=sorted([name for name in filtered_df["name"].dropna().unique() if isinstance(name, str) and name.strip()])
    )


@app.get("/brands", response_model=BrandsResponse)
def get_brands(
    q: Optional[str] = Query(None, description="Search query for brands"),
    limit: int = Query(50, ge=1, le=200, description="Maximum number of brands to return")
):
    """Get brands with optional search filtering"""
    if _data["women"] is None or _data["men"] is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    try:
        all_brands = get_all_brands()
        
        # Filter by query if provided
        if q and q.strip():
            query_lower = q.strip().lower()
            filtered_brands = [
                brand for brand in all_brands 
                if query_lower in brand.name.lower()
            ]
            # Sort by relevance: starts with query first, then contains
            filtered_brands.sort(key=lambda x: (
                not x.name.lower().startswith(query_lower),
                -x.count
            ))
        else:
            filtered_brands = all_brands
        
        # Apply limit
        result_brands = filtered_brands[:limit]
        
        return BrandsResponse(
            brands=result_brands,
            total=len(filtered_brands),
            query=q
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Brand search failed: {str(e)}")


@app.get("/brands/{brand_name}/perfumes")
def get_brand_perfumes(
    brand_name: str,
    gender: Optional[Literal["women", "men"]] = Query(None, description="Filter by gender"),
    limit: int = Query(100, ge=1, le=500, description="Maximum number of perfumes to return")
):
    """Get perfumes for a specific brand"""
    if _data["women"] is None or _data["men"] is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    try:
        # Combine datasets or use specific gender
        if gender:
            dfs = [_data[gender]]
        else:
            dfs = [_data["women"], _data["men"]]
        
        perfumes = []
        brand_lower = brand_name.lower().strip()
        
        for df in dfs:
            # Filter by brand name (exact match or contains)
            brand_matches = df[
                df['by'].str.lower().str.contains(brand_lower, na=False, regex=False) |
                df['by'].str.lower().str.strip().eq(brand_lower)
            ]
            
            for _, row in brand_matches.iterrows():
                perfume_name = row.get('name')
                if isinstance(perfume_name, str) and perfume_name.strip():
                    perfumes.append({
                        "name": perfume_name.strip(),
                        "brand": row.get('by', '').strip(),
                        "gender": row.get('sex', 'unisex')
                    })
        
        # Remove duplicates and sort
        seen = set()
        unique_perfumes = []
        for perfume in perfumes:
            key = f"{perfume['name'].lower()}_{perfume['brand'].lower()}"
            if key not in seen:
                seen.add(key)
                unique_perfumes.append(perfume)
        
        # Sort by name and limit results
        unique_perfumes.sort(key=lambda x: x['name'].lower())
        result_perfumes = unique_perfumes[:limit]
        
        return {
            "brand": brand_name,
            "perfumes": result_perfumes,
            "total": len(unique_perfumes),
            "returned": len(result_perfumes)
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Brand perfumes fetch failed: {str(e)}")


@app.post("/recommend", response_model=RecommendResponse)
def recommend(req: RecommendRequest):
    if not _data["mapping"] or _data[req.gender] is None or _data[req.gender].empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    if not (req.preferred_accords or req.preferred_notes or req.owned_perfumes):
        raise HTTPException(status_code=400, detail="Provide at least one preference")
    
    try:
        # Filter the dataset to include both the requested gender and unisex perfumes
        df = _data[req.gender]
        if 'sex' in df.columns:
            filtered_df = df[df['sex'].isin([req.gender, 'unisex'])]
        else:
            # Fallback if 'sex' column doesn't exist
            filtered_df = df
        
        results = recommend_with_weighted_signals(
            preferred_notes=req.preferred_notes,
            preferred_accords=req.preferred_accords,
            dry_down_notes=req.dry_down_notes[:3],
            df=filtered_df,  # Use filtered dataframe that includes unisex
            mapping=_data["mapping"],
            top_n=req.top_n * 2,
            commonality_preference_1_to_5=req.commonality,
            owned_perfumes=req.owned_perfumes,
            # Owned perfumes are automatically excluded by the recommender engine
        )
        
        # Add longevity and filter if needed
        for r in results:
            name = r.get("name", "").lower()
            r["longevity"] = 1 if "edt" in name or "toilette" in name else 3 if "parfum" in name or "extrait" in name else 2
        
        if req.longevity != "any":
            target = {"edt": 1, "edp": 2, "extrait": 3}[req.longevity]
            results = [r for r in results if r["longevity"] == target]
        
        # Remove duplicates and add proper links from dataset
        seen = set()
        unique = []
        for r in results:
            key = f"{r.get('name', '').lower()}_{r.get('brand', '').lower()}"
            if key not in seen:
                seen.add(key)
                
                # Find the original row to get the proper link
                matching_rows = filtered_df[
                    (filtered_df['name'].str.lower() == r.get('name', '').lower()) &
                    (filtered_df['by'].str.lower() == r.get('brand', '').lower())
                ]
                
                if not matching_rows.empty:
                    row = matching_rows.iloc[0]
                    # Prefer FragranceNet link, fallback to Parfumo link
                    if 'link' in row and pd.notna(row['link']) and str(row['link']).strip():
                        r["link"] = str(row['link']).strip()
                    elif 'matched_parfumo_url' in row and pd.notna(row['matched_parfumo_url']) and str(row['matched_parfumo_url']).strip():
                        r["link"] = str(row['matched_parfumo_url']).strip()
                    else:
                        # Fallback to fragrantica if no other links available
                        brand_slug = r["brand"].lower().replace(" ", "-")
                        name_slug = r["name"].lower().replace(" ", "-").replace("-edt", "").replace("-edp", "").replace("-parfum", "").strip("-")
                        r["link"] = f"https://www.fragrantica.com/perfume/{brand_slug}/{name_slug}.html"
                else:
                    # If no matching row found, use fragrantica fallback
                    brand_slug = r["brand"].lower().replace(" ", "-")
                    name_slug = r["name"].lower().replace(" ", "-").replace("-edt", "").replace("-edp", "").replace("-parfum", "").strip("-")
                    r["link"] = f"https://www.fragrantica.com/perfume/{brand_slug}/{name_slug}.html"
                
                # Remove debug scores if running on Vercel
                if os.getenv("VERCEL_ENV"):
                    r.pop("score_accord", None)
                    r.pop("score_notes", None)
                
                unique.append(r)
        
        return RecommendResponse(gender=req.gender, results=[RecommendItem(**r) for r in unique[:req.top_n]])
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation failed: {e}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

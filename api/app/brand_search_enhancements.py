"""
Backend enhancements for brand-first perfume search functionality.
This file contains the modifications needed to support the enhanced brand-first search.
"""

from typing import List, Dict, Optional, Literal
from pydantic import BaseModel
import pandas as pd


class PerfumeData(BaseModel):
    name: str
    brand: str
    sex: str
    link: Optional[str] = None


class BrandData(BaseModel):
    brand_name: str
    perfume_count: int
    sample_perfumes: List[str]  # Sample perfumes from this brand


class EnhancedOptionsResponse(BaseModel):
    gender: Literal["women", "men"]
    accords: List[str]
    notes: List[str] 
    perfume_names: List[str]
    # New brand-specific data
    brands: List[BrandData]
    perfume_data: List[PerfumeData]


def extract_brand_data(df: pd.DataFrame) -> List[BrandData]:
    """Extract brand information with perfume counts and samples."""
    brand_data = []
    
    # Group by brand and count perfumes
    brand_groups = df.groupby('by')
    
    for brand_name, group in brand_groups:
        perfume_count = len(group)
        sample_perfumes = group['name'].head(3).tolist()  # Get first 3 as samples
        
        brand_data.append(BrandData(
            brand_name=brand_name,
            perfume_count=perfume_count,
            sample_perfumes=sample_perfumes
        ))
    
    # Sort by perfume count (descending) then by brand name
    brand_data.sort(key=lambda x: (-x.perfume_count, x.brand_name))
    
    return brand_data


def extract_perfume_data(df: pd.DataFrame) -> List[PerfumeData]:
    """Extract full perfume data including brand information."""
    perfume_data = []
    
    for _, row in df.iterrows():
        perfume_data.append(PerfumeData(
            name=row.get('name', ''),
            brand=row.get('by', ''),
            sex=row.get('sex', ''),
            link=row.get('link', None)
        ))
    
    # Sort by brand then by name for consistent ordering
    perfume_data.sort(key=lambda x: (x.brand, x.name))
    
    return perfume_data


def filter_perfumes_by_brand(perfume_data: List[PerfumeData], brand_name: str) -> List[PerfumeData]:
    """Filter perfumes by specific brand."""
    return [p for p in perfume_data if p.brand.lower() == brand_name.lower()]


def search_brands(brands: List[BrandData], query: str, limit: int = 15) -> List[BrandData]:
    """Search brands with priority for starts-with matches."""
    if not query.strip():
        return brands[:10]  # Return top 10 brands by perfume count
    
    query_lower = query.lower().strip()
    
    # Priority matching: starts-with first, then contains
    starts_with = [b for b in brands if b.brand_name.lower().startswith(query_lower)]
    contains = [b for b in brands 
                if not b.brand_name.lower().startswith(query_lower) 
                and query_lower in b.brand_name.lower()]
    
    return (starts_with + contains)[:limit]


def search_perfumes_by_brand_and_name(
    perfume_data: List[PerfumeData], 
    brand_filter: Optional[str] = None,
    name_query: Optional[str] = None,
    limit: int = 20
) -> List[PerfumeData]:
    """Search perfumes with optional brand filter and name query."""
    # Start with all perfumes or filter by brand
    if brand_filter:
        results = filter_perfumes_by_brand(perfume_data, brand_filter)
    else:
        results = perfume_data
    
    # Filter by name query if provided
    if name_query and name_query.strip():
        query_lower = name_query.lower().strip()
        
        # Priority matching for names
        starts_with = [p for p in results if p.name.lower().startswith(query_lower)]
        contains = [p for p in results 
                   if not p.name.lower().startswith(query_lower) 
                   and query_lower in p.name.lower()]
        
        results = starts_with + contains
    
    return results[:limit]


# Example integration with the main FastAPI app:
"""
# Add these routes to main.py:

@app.get("/brands", response_model=List[BrandData])
def get_brands(gender: Literal["women", "men"] = "women", query: str = ""):
    '''Get brands with perfume counts and search functionality.'''
    df = _get_df(gender)
    brands = extract_brand_data(df)
    
    if query:
        brands = search_brands(brands, query)
    
    return brands


@app.get("/perfumes/by-brand")
def get_perfumes_by_brand(
    brand: str,
    gender: Literal["women", "men"] = "women",
    query: str = "",
    limit: int = 20
):
    '''Get perfumes filtered by brand and optional name query.'''
    df = _get_df(gender)
    perfume_data = extract_perfume_data(df)
    
    results = search_perfumes_by_brand_and_name(
        perfume_data, 
        brand_filter=brand, 
        name_query=query if query else None,
        limit=limit
    )
    
    return {"brand": brand, "perfumes": results, "count": len(results)}


# Modify the existing /options endpoint:
@app.get("/options", response_model=EnhancedOptionsResponse)
def get_options(gender: Literal["women", "men"] = "women"):
    if not _mapping:
        raise HTTPException(status_code=500, detail="Accord mapping not loaded")

    df = _get_df(gender)
    
    # Existing accord and notes extraction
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

    notes = extract_all_notes(df)
    
    # Extract perfume names for backward compatibility
    perfume_names = []
    name_col = df.get("name")
    if name_col is not None:
        perfume_names = name_col.dropna().unique().tolist()
        perfume_names = sorted([name for name in perfume_names if isinstance(name, str) and name.strip()])
    
    # NEW: Extract brand and perfume data
    brands = extract_brand_data(df)
    perfume_data = extract_perfume_data(df)

    return EnhancedOptionsResponse(
        gender=gender, 
        accords=sorted(list(accords_set)), 
        notes=notes, 
        perfume_names=perfume_names,
        brands=brands,
        perfume_data=perfume_data
    )
"""


# Utility functions for CSV analysis
def analyze_brand_distribution(csv_path: str) -> Dict:
    """Analyze brand distribution in a CSV file."""
    df = pd.read_csv(csv_path)
    
    if 'by' not in df.columns:
        return {"error": "No 'by' column found for brand data"}
    
    brand_counts = df['by'].value_counts().to_dict()
    total_perfumes = len(df)
    total_brands = len(brand_counts)
    
    # Get top and bottom brands
    top_brands = dict(list(brand_counts.items())[:10])
    bottom_brands = dict(list(brand_counts.items())[-5:])
    
    return {
        "total_perfumes": total_perfumes,
        "total_brands": total_brands,
        "average_per_brand": total_perfumes / total_brands if total_brands > 0 else 0,
        "top_brands": top_brands,
        "bottom_brands": bottom_brands,
        "brand_distribution": brand_counts
    }


def get_brand_perfume_samples(csv_path: str, brand_name: str, limit: int = 5) -> List[str]:
    """Get sample perfumes for a specific brand."""
    df = pd.read_csv(csv_path)
    
    if 'by' not in df.columns or 'name' not in df.columns:
        return []
    
    brand_perfumes = df[df['by'].str.lower() == brand_name.lower()]
    return brand_perfumes['name'].head(limit).tolist()


if __name__ == "__main__":
    # Example usage and testing
    import os
    
    # Test with your CSV files
    csv_files = [
        "fragrancenet_master_df.csv",
        "male_sellers_with_full_details_final.csv"
    ]
    
    for csv_file in csv_files:
        if os.path.exists(csv_file):
            print(f"\n=== Analysis for {csv_file} ===")
            analysis = analyze_brand_distribution(csv_file)
            
            print(f"Total perfumes: {analysis.get('total_perfumes')}")
            print(f"Total brands: {analysis.get('total_brands')}")
            print(f"Average per brand: {analysis.get('average_per_brand', 0):.2f}")
            
            print("\nTop 10 brands:")
            for brand, count in analysis.get('top_brands', {}).items():
                print(f"  {brand}: {count} perfumes")
            
            # Sample perfumes from top brand
            if analysis.get('top_brands'):
                top_brand = list(analysis['top_brands'].keys())[0]
                samples = get_brand_perfume_samples(csv_file, top_brand)
                print(f"\nSample perfumes from {top_brand}:")
                for sample in samples:
                    print(f"  - {sample}")
        else:
            print(f"CSV file not found: {csv_file}")

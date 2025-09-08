"""
Centralized Data Manager for Whiff API

Handles CSV data loading and caching for both FastAPI and serverless functions.
Eliminates code duplication across multiple endpoints.
"""

import os
import pandas as pd
from typing import Dict, List, Optional, Tuple
from functools import lru_cache
import logging

try:
    from .logger import setup_logger
    logger = setup_logger("data_manager")
except ImportError:
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger("data_manager")

try:
    from app.recommender.fragrance_recommender import load_relational_mapping
except ImportError:
    import sys
    sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
    from app.recommender.fragrance_recommender import load_relational_mapping


class DataManager:
    """
    Singleton data manager that handles CSV loading and common operations.
    Works with both FastAPI (shared instance) and serverless functions (per-request).
    """
    
    _instance = None
    _initialized = False
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DataManager, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        if not self._initialized:
            self.women_data: Optional[pd.DataFrame] = None
            self.men_data: Optional[pd.DataFrame] = None
            self.mapping: Optional[Dict] = None
            self.brands_cache: Optional[List[Dict]] = None
            self._loaded = False
            DataManager._initialized = True
    
    def ensure_data_loaded(self) -> None:
        """Load data if not already loaded. Thread-safe for serverless."""
        if self._loaded:
            return
            
        try:
            self._load_csv_data()
            self._loaded = True
            logger.info("Data loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load data: {e}")
            raise Exception(f"Data loading failed: {e}")
    
    def _clean_perfume_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Clean perfume data by filtering out invalid/NaN essential data upfront.
        This prevents bad data from reaching any business logic.
        
        Also removes duplicates and variant perfumes that cause recommendation issues.
        """
        # Essential fields that must not be NaN/empty
        essential_fields = ['name', 'by']  # name and brand are absolutely required
        
        # Filter out rows with NaN essential fields
        clean_df = df.dropna(subset=essential_fields)
        
        # Filter out empty strings in essential fields
        for field in essential_fields:
            clean_df = clean_df[clean_df[field].astype(str).str.strip() != '']
        
        # Filter out rows where name or brand are just 'nan' strings
        clean_df = clean_df[~clean_df['name'].astype(str).str.lower().eq('nan')]
        clean_df = clean_df[~clean_df['by'].astype(str).str.lower().eq('nan')]
        
        # Optional: Filter out obvious test/dummy data
        clean_df = clean_df[~clean_df['name'].astype(str).str.lower().str.contains('test|dummy|example', na=False)]
        clean_df = clean_df[~clean_df['by'].astype(str).str.lower().str.contains('test|dummy|example', na=False)]
        
        # Clean fragrance data fields - remove rows where critical fields are 'nan' strings
        # but allow actual NaN values (some perfumes legitimately don't have detailed notes)
        fragrance_fields = ['main_accords', 'top_notes', 'middle_notes', 'base_notes']
        
        # main_accords is critical for recommendations - must exist and not be 'nan'
        if 'main_accords' in clean_df.columns:
            clean_df = clean_df.dropna(subset=['main_accords'])
            clean_df = clean_df[clean_df['main_accords'].astype(str).str.strip() != '']
            clean_df = clean_df[~clean_df['main_accords'].astype(str).str.lower().eq('nan')]
        
        # For notes fields, only remove 'nan' strings but keep actual NaN values
        for field in ['top_notes', 'middle_notes', 'base_notes']:
            if field in clean_df.columns:
                # Replace 'nan' strings with actual NaN values
                mask = clean_df[field].astype(str).str.lower().eq('nan')
                clean_df.loc[mask, field] = pd.NA
        
        # DUPLICATE REMOVAL: Remove exact duplicates only (same name + brand)
        logger.debug(f"Before duplicate removal: {len(clean_df)} perfumes")
        clean_df = clean_df.drop_duplicates(subset=['name', 'by'], keep='first')
        logger.debug(f"After exact duplicate removal: {len(clean_df)} perfumes")
        
        return clean_df.reset_index(drop=True)
    
    
    def _load_csv_data(self) -> None:
        """Load CSV data from files with fallback options."""
        api_dir = os.path.dirname(os.path.dirname(__file__))  # Go up from utils/
        
        # Primary CSV files
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        mapping_file = os.path.join(api_dir, "app/recommender/relational_mapping.py")
        
        # Fallback options
        master_csv = os.path.join(os.path.dirname(api_dir), "master_parfumo.csv")
        fragrancenet_csv = os.path.join(os.path.dirname(api_dir), "fragrancenet_master_df.csv")
        
        # Try to load individual files first
        if os.path.exists(women_csv) and os.path.exists(men_csv):
            logger.debug(f"Loading individual CSV files: {women_csv}, {men_csv}")
            self.women_data = self._clean_perfume_data(pd.read_csv(women_csv, encoding='utf-8-sig'))
            self.men_data = self._clean_perfume_data(pd.read_csv(men_csv, encoding='utf-8-sig'))
            
        # Fallback to master files
        elif os.path.exists(master_csv):
            logger.debug(f"Loading master CSV: {master_csv}")
            df = pd.read_csv(master_csv, encoding='utf-8-sig')
            self.women_data = self._clean_perfume_data(df[df['sex'].isin(['women', 'unisex'])])
            self.men_data = self._clean_perfume_data(df[df['sex'].isin(['men', 'unisex'])])
            
        elif os.path.exists(fragrancenet_csv):
            logger.debug(f"Loading fragrancenet CSV: {fragrancenet_csv}")
            df = pd.read_csv(fragrancenet_csv, encoding='utf-8-sig')
            self.women_data = self._clean_perfume_data(df[df['sex'].isin(['women', 'unisex'])])
            self.men_data = self._clean_perfume_data(df[df['sex'].isin(['men', 'unisex'])])
            
        else:
            raise FileNotFoundError("No CSV data files found")
        
        # Load mapping
        if os.path.exists(mapping_file):
            self.mapping = load_relational_mapping(mapping_file)
        else:
            logger.warning("Mapping file not found, some features may not work")
            self.mapping = {}
        
        logger.info(f"Loaded {len(self.women_data)} women's perfumes, {len(self.men_data)} men's perfumes")
    
    def get_dataframe(self, gender: str) -> pd.DataFrame:
        """Get dataframe for specified gender."""
        self.ensure_data_loaded()
        
        if gender == "women":
            return self.women_data
        elif gender == "men":
            return self.men_data
        else:
            raise ValueError(f"Invalid gender: {gender}")
    
    def get_filtered_dataframe(self, gender: str) -> pd.DataFrame:
        """Get dataframe filtered by gender + unisex."""
        df = self.get_dataframe(gender)
        
        if 'sex' in df.columns:
            return df[df['sex'].isin([gender, 'unisex'])]
        return df
    
    def get_mapping(self) -> Dict:
        """Get the relational mapping dictionary."""
        self.ensure_data_loaded()
        return self.mapping or {}
    
    @lru_cache(maxsize=1)
    def get_all_brands(self) -> List[Dict[str, any]]:
        """Get all brands with counts, cached."""
        self.ensure_data_loaded()
        
        if self.brands_cache:
            return self.brands_cache
        
        brand_counts = {}
        
        # Process both datasets
        for df in [self.women_data, self.men_data]:
            for _, row in df.iterrows():
                brand_name = row.get('by')
                if isinstance(brand_name, str) and brand_name.strip():
                    brand_name = brand_name.strip()
                    brand_counts[brand_name] = brand_counts.get(brand_name, 0) + 1
        
        # Convert to sorted list
        brands = [{"name": brand, "count": count} 
                 for brand, count in brand_counts.items() if count > 0]
        brands.sort(key=lambda x: x["count"], reverse=True)
        
        self.brands_cache = brands
        return brands
    
    def extract_all_notes(self, df: pd.DataFrame) -> List[str]:
        """Extract all unique notes from the dataset."""
        all_notes = set()
        note_columns = ['top_notes', 'middle_notes', 'base_notes']
        
        for col in note_columns:
            if col in df.columns:
                for val in df[col].astype(str).fillna(""):
                    if val and val != "nan":
                        for token in val.split(","):
                            tok = token.strip().lower()
                            if tok and len(tok) > 1:
                                all_notes.add(tok)
        
        return sorted(all_notes)
    
    def get_brand_perfumes(self, brand_name: str, gender: Optional[str] = None, limit: int = 100) -> List[Dict]:
        """Get perfumes for a specific brand."""
        self.ensure_data_loaded()
        
        # Combine datasets or use specific gender
        if gender and gender in ['women', 'men']:
            dfs = [self.get_dataframe(gender)]
        else:
            dfs = [self.women_data, self.men_data]
        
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
        return unique_perfumes[:limit]
    
    def is_data_loaded(self) -> bool:
        """Check if data is loaded."""
        return self._loaded
    
    def get_health_status(self) -> Dict:
        """Get health status for health check endpoints."""
        try:
            self.ensure_data_loaded()
            return {
                "status": "ok",
                "data_loaded": True,
                "mapping_loaded": bool(self.mapping),
                "women_count": len(self.women_data) if self.women_data is not None else 0,
                "men_count": len(self.men_data) if self.men_data is not None else 0
            }
        except Exception as e:
            return {
                "status": "error",
                "data_loaded": False,
                "mapping_loaded": False,
                "error": str(e)
            }


# Global instance for FastAPI (reused across requests)
data_manager = DataManager()

# Function for serverless (creates new instance per request if needed)
def get_data_manager() -> DataManager:
    """Get data manager instance. Works for both FastAPI and serverless."""
    return DataManager()

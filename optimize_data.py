#!/usr/bin/env python3
"""
Data optimization script for Vercel functions
Creates smaller, preprocessed data files for faster cold starts
"""
import pandas as pd
import numpy as np
import json
import pickle
import os
from pathlib import Path

def optimize_csv_data():
    """Create optimized data files for faster loading"""
    
    print("🔄 Optimizing CSV data for faster Vercel functions...")
    
    # Load original CSVs
    api_dir = Path("api")
    women_csv = api_dir / "women_sellers_with_full_details_final.csv"
    men_csv = api_dir / "male_sellers_with_full_details_final.csv"
    
    if not women_csv.exists() or not men_csv.exists():
        print("❌ Original CSV files not found")
        return
    
    print(f"📊 Loading {women_csv.name} ({women_csv.stat().st_size / 1024:.1f}KB)")
    women_df = pd.read_csv(women_csv, encoding='utf-8-sig')
    
    print(f"📊 Loading {men_csv.name} ({men_csv.stat().st_size / 1024:.1f}KB)")
    men_df = pd.read_csv(men_csv, encoding='utf-8-sig')
    
    print(f"📈 Original sizes: Women={len(women_df)} rows, Men={len(men_df)} rows")
    
    # Optimization 1: Remove unnecessary columns
    essential_columns = [
        'name', 'by', 'sex', 'main_accords', 
        'top_notes', 'middle_notes', 'base_notes',
        'total_rating', 'link', 'matched_parfumo_url'
    ]
    
    def optimize_dataframe(df, gender_name):
        """Optimize a single dataframe"""
        print(f"\n🔧 Optimizing {gender_name} dataset...")
        
        # Keep only essential columns
        available_cols = [col for col in essential_columns if col in df.columns]
        df_opt = df[available_cols].copy()
        
        # Clean and optimize data
        df_opt = df_opt.dropna(subset=['main_accords', 'name', 'by'])
        
        # Preprocess string columns to reduce runtime overhead
        string_columns = ['name', 'by', 'main_accords', 'top_notes', 'middle_notes', 'base_notes']
        for col in string_columns:
            if col in df_opt.columns:
                # Fill NaN with empty strings and strip whitespace
                df_opt[col] = df_opt[col].fillna('').astype(str).str.strip()
        
        # Precompute lowercased versions for faster runtime matching
        df_opt['name_lower'] = df_opt['name'].str.lower()
        df_opt['by_lower'] = df_opt['by'].str.lower()
        
        # Parse and precompute user ratings to avoid runtime parsing
        df_opt['user_rating_parsed'] = df_opt['total_rating'].apply(parse_rating_fast)
        df_opt['rating_count_parsed'] = df_opt['total_rating'].apply(parse_rating_count_fast)
        
        print(f"✅ Optimized {gender_name}: {len(df_opt)} rows, {len(df_opt.columns)} columns")
        return df_opt
    
    def parse_rating_fast(rating_str):
        """Fast rating parsing"""
        if not isinstance(rating_str, str):
            return 7.0
        try:
            import re
            match = re.search(r"([\\d\\.]+)", rating_str)
            return float(match.group(1)) if match else 7.0
        except:
            return 7.0
    
    def parse_rating_count_fast(rating_str):
        """Fast rating count parsing"""
        if not isinstance(rating_str, str):
            return 0.0
        try:
            import re
            match = re.search(r"\\((\\d+)\\s+Ratings\\)", rating_str)
            return float(match.group(1)) if match else 0.0
        except:
            return 0.0
    
    # Optimize both datasets
    women_opt = optimize_dataframe(women_df, "Women")
    men_opt = optimize_dataframe(men_df, "Men")
    
    # Save optimized CSVs (smaller files)
    women_opt_path = api_dir / "women_optimized.csv"
    men_opt_path = api_dir / "men_optimized.csv"
    
    women_opt.to_csv(women_opt_path, index=False)
    men_opt.to_csv(men_opt_path, index=False)
    
    print(f"\n💾 Saved optimized files:")
    print(f"   {women_opt_path.name}: {women_opt_path.stat().st_size / 1024:.1f}KB (was {women_csv.stat().st_size / 1024:.1f}KB)")
    print(f"   {men_opt_path.name}: {men_opt_path.stat().st_size / 1024:.1f}KB (was {men_csv.stat().st_size / 1024:.1f}KB)")
    
    # Optimization 2: Create precomputed indexes for faster lookups
    print(f"\n🗂️  Creating lookup indexes...")
    
    # Create brand name index
    brand_index = {}
    for df_name, df in [("women", women_opt), ("men", men_opt)]:
        for idx, row in df.iterrows():
            brand_lower = row['by_lower']
            if brand_lower not in brand_index:
                brand_index[brand_lower] = {"women": [], "men": []}
            brand_index[brand_lower][df_name].append(idx)
    
    # Save brand index
    brand_index_path = api_dir / "brand_index.json"
    with open(brand_index_path, 'w') as f:
        json.dump(brand_index, f)
    print(f"✅ Brand index saved: {len(brand_index)} brands")
    
    # Optimization 3: Create accord/notes lookup tables
    print(f"\n📝 Creating accord/notes lookup tables...")
    
    def extract_unique_values(df, column):
        """Extract unique values from a column efficiently"""
        values = set()
        for val in df[column].dropna():
            if val and str(val) != 'nan':
                for token in str(val).split(','):
                    clean_token = token.strip().lower()
                    if clean_token and len(clean_token) > 1:
                        values.add(clean_token)
        return sorted(values)
    
    # Extract all unique accords and notes
    all_accords = set()
    all_notes = set()
    
    for df in [women_opt, men_opt]:
        all_accords.update(extract_unique_values(df, 'main_accords'))
        for note_col in ['top_notes', 'middle_notes', 'base_notes']:
            all_notes.update(extract_unique_values(df, note_col))
    
    # Save lookup tables
    lookups = {
        "accords": sorted(all_accords),
        "notes": sorted(all_notes)
    }
    
    lookup_path = api_dir / "lookup_tables.json"
    with open(lookup_path, 'w') as f:
        json.dump(lookups, f)
    
    print(f"✅ Lookup tables saved: {len(all_accords)} accords, {len(all_notes)} notes")
    
    print(f"\n🎯 Optimization complete!")
    print(f"📊 Original total size: {(women_csv.stat().st_size + men_csv.stat().st_size) / 1024:.1f}KB")
    print(f"📉 Optimized total size: {(women_opt_path.stat().st_size + men_opt_path.stat().st_size) / 1024:.1f}KB")
    print(f"💰 Size reduction: {((women_csv.stat().st_size + men_csv.stat().st_size) - (women_opt_path.stat().st_size + men_opt_path.stat().st_size)) / 1024:.1f}KB")

if __name__ == "__main__":
    optimize_csv_data()

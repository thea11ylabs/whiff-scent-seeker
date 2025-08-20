#!/usr/bin/env python3

import sys
import os
import json
import pandas as pd

# Add the api directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'api'))

def test_csv_loading():
    """Test CSV data loading functions directly"""
    print("🧪 Testing CSV Data Loading")
    print("-" * 40)
    
    # Test options module loading
    try:
        import options
        print("✅ Options module imported successfully")
        
        # Test data loading
        options.load_csv_data()
        print("✅ CSV data loaded successfully")
        
        # Check data
        women_data = options._data_cache["women"]
        men_data = options._data_cache["men"]
        
        print(f"   - Women's data: {len(women_data) if women_data is not None else 0} records")
        print(f"   - Men's data: {len(men_data) if men_data is not None else 0} records")
        
        if women_data is not None and not women_data.empty:
            print(f"   - Women's columns: {list(women_data.columns)}")
            print(f"   - Sample women's record: {women_data.iloc[0].to_dict()}")
        
    except Exception as e:
        print(f"❌ Error testing options: {e}")
        import traceback
        traceback.print_exc()

def test_options_logic():
    """Test options extraction logic"""
    print("\n🧪 Testing Options Extraction Logic")
    print("-" * 40)
    
    try:
        import options
        
        # Ensure data is loaded
        options.load_csv_data()
        
        # Test women's data
        women_df = options._data_cache["women"]
        if women_df is not None and not women_df.empty:
            # Test accord extraction
            accords_set = set()
            if 'main_accords' in women_df.columns:
                for val in women_df["main_accords"].astype(str).fillna(""):
                    if val and val != "nan":
                        for token in val.split(","):
                            tok = token.strip().lower()
                            if tok and len(tok) > 1:
                                accords_set.add(tok)
            
            print(f"✅ Extracted {len(accords_set)} unique accords for women")
            print(f"   Sample accords: {sorted(list(accords_set))[:10]}")
            
            # Test notes extraction
            notes = options.extract_all_notes(women_df)
            print(f"✅ Extracted {len(notes)} unique notes for women")
            print(f"   Sample notes: {notes[:10] if notes else []}")
            
            # Test perfume names
            perfume_names = []
            if 'name' in women_df.columns:
                for name in women_df["name"].dropna().unique():
                    if isinstance(name, str) and name.strip():
                        perfume_names.append(name.strip())
            
            print(f"✅ Extracted {len(perfume_names)} perfume names for women")
            print(f"   Sample names: {perfume_names[:5] if perfume_names else []}")
        
    except Exception as e:
        print(f"❌ Error testing options logic: {e}")
        import traceback
        traceback.print_exc()

def test_brands_logic():
    """Test brands extraction logic"""
    print("\n🧪 Testing Brands Extraction Logic")
    print("-" * 40)
    
    try:
        import brands
        
        # Ensure data is loaded
        brands.load_csv_data()
        
        # Test brand extraction
        all_brands = brands.get_all_brands()
        
        print(f"✅ Extracted {len(all_brands)} unique brands")
        print(f"   Top 10 brands: {all_brands[:10] if all_brands else []}")
        
    except Exception as e:
        print(f"❌ Error testing brands logic: {e}")
        import traceback
        traceback.print_exc()

def test_recommend_logic():
    """Test recommendation logic"""
    print("\n🧪 Testing Recommendation Logic")
    print("-" * 40)
    
    try:
        import recommend
        
        # Ensure data is loaded
        recommend.load_csv_data()
        
        # Test recommendation
        women_df = recommend._data_cache["women"]
        if women_df is not None and not women_df.empty:
            recommendations = recommend.simple_recommend(
                df=women_df,
                preferred_accords=["floral", "fresh"],
                preferred_notes=["rose"],
                top_n=3
            )
            
            print(f"✅ Generated {len(recommendations)} recommendations")
            for i, rec in enumerate(recommendations, 1):
                print(f"   {i}. {rec['name']} by {rec['brand']} (Score: {rec['score_total']:.2f})")
        
    except Exception as e:
        print(f"❌ Error testing recommend logic: {e}")
        import traceback
        traceback.print_exc()

def main():
    print("🚀 Testing HTTP Handler Logic Directly")
    print("=" * 50)
    
    test_csv_loading()
    test_options_logic()
    test_brands_logic()
    test_recommend_logic()
    
    print("\n✅ Direct testing completed!")

if __name__ == "__main__":
    main()

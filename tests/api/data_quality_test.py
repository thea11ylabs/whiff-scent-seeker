#!/usr/bin/env python3
"""
Data Quality Test

Deep validation of data quality improvements after refactoring.
Checks for NaN values, empty strings, and data consistency.
"""

import sys
import os
import pandas as pd
from typing import Dict, List, Any

# Add project root to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))

def check_dataframe_quality(df: pd.DataFrame, name: str):
    """Check data quality of a dataframe"""
    print(f"\n📊 Data Quality Check: {name}")
    
    total_rows = len(df)
    print(f"   Total rows: {total_rows:,}")
    
    # Check essential fields
    essential_fields = ['name', 'by']
    for field in essential_fields:
        if field in df.columns:
            nan_count = df[field].isna().sum()
            empty_count = (df[field].astype(str).str.strip() == '').sum()
            nan_string_count = (df[field].astype(str).str.lower() == 'nan').sum()
            
            print(f"   {field}:")
            print(f"      NaN values: {nan_count}")
            print(f"      Empty strings: {empty_count}")
            print(f"      'nan' strings: {nan_string_count}")
            
            if nan_count == 0 and empty_count == 0 and nan_string_count == 0:
                print(f"      ✅ {field} is CLEAN")
            else:
                print(f"      ❌ {field} has data quality issues")
    
    # Check optional fields
    optional_fields = ['main_accords', 'top_notes', 'middle_notes', 'base_notes']
    for field in optional_fields:
        if field in df.columns:
            nan_count = df[field].isna().sum()
            nan_string_count = (df[field].astype(str).str.lower() == 'nan').sum()
            
            print(f"   {field}: {nan_count} NaN, {nan_string_count} 'nan' strings")
    
    # Sample some actual data
    print(f"   Sample data:")
    for i, (_, row) in enumerate(df.head(3).iterrows()):
        name = row.get('name', 'N/A')
        brand = row.get('by', 'N/A')
        print(f"      {i+1}. '{name}' by '{brand}'")
    
    return {
        'total_rows': total_rows,
        'clean_names': df['name'].notna().sum() if 'name' in df.columns else 0,
        'clean_brands': df['by'].notna().sum() if 'by' in df.columns else 0
    }


def test_recommendation_quality():
    """Test quality of recommendation results"""
    print("\n🎯 Testing Recommendation Result Quality...")
    
    try:
        from api.utils.data_manager import get_data_manager
        from api.core.fragrance_operations import get_recommendations
        
        dm = get_data_manager()
        df = dm.get_filtered_dataframe('women')
        mapping = dm.get_mapping()
        
        # Get some recommendations
        recommendations = get_recommendations(
            preferred_notes=['rose'],
            preferred_accords=['floral'],
            dry_down_notes=[],
            df=df,
            mapping=mapping,
            top_n=10,
            commonality=3,
            longevity_filter='any'
        )
        
        print(f"   Got {len(recommendations)} recommendations")
        
        # Check each recommendation for quality issues
        quality_issues = 0
        
        for i, rec in enumerate(recommendations):
            name = rec.get('name', '')
            brand = rec.get('brand', '')
            
            issues = []
            
            # Check for NaN/None/empty values
            if not name or str(name).lower() in ['nan', 'none', '']:
                issues.append('invalid name')
            
            if not brand or str(brand).lower() in ['nan', 'none', '']:
                issues.append('invalid brand')
            
            # Check for weird values
            if 'nan' in str(name).lower():
                issues.append('name contains "nan"')
            
            if 'nan' in str(brand).lower():
                issues.append('brand contains "nan"')
            
            if issues:
                quality_issues += 1
                print(f"      ❌ Result {i+1}: {', '.join(issues)}")
                print(f"         Name: '{name}', Brand: '{brand}'")
            else:
                print(f"      ✅ Result {i+1}: '{name}' by '{brand}'")
        
        print(f"\n   Quality Summary:")
        print(f"      Clean results: {len(recommendations) - quality_issues}/{len(recommendations)}")
        print(f"      Results with issues: {quality_issues}")
        
        if quality_issues == 0:
            print(f"      🎉 ALL RECOMMENDATIONS ARE CLEAN!")
        else:
            print(f"      ⚠️  {quality_issues} recommendations have data quality issues")
        
        return quality_issues == 0
        
    except Exception as e:
        print(f"   ❌ Failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_brand_quality():
    """Test quality of brand data"""
    print("\n🏷️  Testing Brand Data Quality...")
    
    try:
        from api.utils.data_manager import get_data_manager
        
        dm = get_data_manager()
        brands = dm.get_all_brands()
        
        print(f"   Total brands: {len(brands)}")
        
        quality_issues = 0
        
        for brand in brands[:10]:  # Check first 10 brands
            name = brand.get('name', '')
            count = brand.get('count', 0)
            
            issues = []
            
            if not name or str(name).lower() in ['nan', 'none', '']:
                issues.append('invalid name')
            
            if count <= 0:
                issues.append('invalid count')
            
            if 'nan' in str(name).lower():
                issues.append('name contains "nan"')
            
            if issues:
                quality_issues += 1
                print(f"      ❌ Brand '{name}' ({count}): {', '.join(issues)}")
            else:
                print(f"      ✅ '{name}' ({count} perfumes)")
        
        print(f"\n   Quality Summary (first 10 brands):")
        print(f"      Clean brands: {10 - quality_issues}/10")
        print(f"      Brands with issues: {quality_issues}")
        
        return quality_issues == 0
        
    except Exception as e:
        print(f"   ❌ Failed: {e}")
        return False


def run_data_quality_tests():
    """Run all data quality tests"""
    print("🧪 Data Quality Tests for Refactored API\n")
    print("=" * 60)
    
    try:
        from api.utils.data_manager import get_data_manager
        
        dm = get_data_manager()
        
        # Check dataframes
        women_df = dm.get_filtered_dataframe('women')
        men_df = dm.get_filtered_dataframe('men')
        
        women_quality = check_dataframe_quality(women_df, "Women's Perfumes")
        men_quality = check_dataframe_quality(men_df, "Men's Perfumes")
        
        # Test recommendations quality
        rec_quality = test_recommendation_quality()
        
        # Test brand quality
        brand_quality = test_brand_quality()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 DATA QUALITY SUMMARY")
        print("=" * 60)
        
        print(f"🗂️  Data Loaded:")
        print(f"   Women's perfumes: {women_quality['total_rows']:,} (clean: {women_quality['clean_names']})")
        print(f"   Men's perfumes: {men_quality['total_rows']:,} (clean: {men_quality['clean_brands']})")
        
        print(f"\n🎯 Quality Assessment:")
        if women_quality['clean_names'] == women_quality['total_rows']:
            print("   ✅ Women's data is CLEAN")
        else:
            print("   ❌ Women's data has quality issues")
            
        if men_quality['clean_brands'] == men_quality['total_rows']:
            print("   ✅ Men's data is CLEAN")
        else:
            print("   ❌ Men's data has quality issues")
        
        if rec_quality:
            print("   ✅ Recommendation results are CLEAN")
        else:
            print("   ❌ Recommendation results have quality issues")
        
        if brand_quality:
            print("   ✅ Brand data is CLEAN")
        else:
            print("   ❌ Brand data has quality issues")
        
        all_clean = rec_quality and brand_quality
        if all_clean:
            print("\n🎉 OVERALL: All data is CLEAN! NaN filtering worked perfectly!")
        else:
            print("\n⚠️  OVERALL: Some data quality issues remain")
        
        return all_clean
        
    except Exception as e:
        print(f"❌ Data quality tests failed: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = run_data_quality_tests()
    sys.exit(0 if success else 1)

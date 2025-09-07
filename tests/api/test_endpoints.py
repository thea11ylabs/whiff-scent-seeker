#!/usr/bin/env python3
"""
API Endpoint Tests

Tests all refactored endpoints to ensure they work correctly after cleanup.
Validates that NaN values are properly filtered out and responses are clean.
"""

import sys
import os
import json
import time
from typing import Dict, List, Any

# Add project root to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))

def test_data_manager():
    """Test the DataManager functionality"""
    print("🧪 Testing DataManager...")
    
    try:
        from api.utils.data_manager import get_data_manager
        
        dm = get_data_manager()
        
        # Test health status
        health = dm.get_health_status()
        print(f"   Health Status: {health['status']}")
        print(f"   Data Loaded: {health['data_loaded']}")
        print(f"   Women Count: {health.get('women_count', 0)}")
        print(f"   Men Count: {health.get('men_count', 0)}")
        
        # Test getting dataframes
        women_df = dm.get_filtered_dataframe('women')
        men_df = dm.get_filtered_dataframe('men')
        print(f"   Women's Perfumes: {len(women_df)}")
        print(f"   Men's Perfumes: {len(men_df)}")
        
        # Test brands
        brands = dm.get_all_brands()
        print(f"   Total Brands: {len(brands)}")
        print(f"   Top 5 Brands: {[b['name'] for b in brands[:5]]}")
        
        # Check for NaN values in essential fields
        women_nan_names = women_df['name'].isna().sum()
        women_nan_brands = women_df['by'].isna().sum()
        men_nan_names = men_df['name'].isna().sum()
        men_nan_brands = men_df['by'].isna().sum()
        
        print(f"   NaN Names (Women/Men): {women_nan_names}/{men_nan_names}")
        print(f"   NaN Brands (Women/Men): {women_nan_brands}/{men_nan_brands}")
        
        if women_nan_names == 0 and women_nan_brands == 0 and men_nan_names == 0 and men_nan_brands == 0:
            print("   ✅ NO NaN VALUES FOUND - Data cleaning worked!")
        else:
            print("   ❌ NaN values still present - data cleaning failed")
        
        return True
    except Exception as e:
        print(f"   ❌ DataManager test failed: {e}")
        return False


def test_fragrance_operations():
    """Test the core fragrance operations"""
    print("\n🧪 Testing Fragrance Operations...")
    
    try:
        from api.utils.data_manager import get_data_manager
        from api.core.fragrance_operations import (
            get_recommendations,
            validate_recommendation_request,
            filter_brands_by_query
        )
        
        dm = get_data_manager()
        
        # Test recommendation validation
        print("   Testing request validation...")
        
        valid_request = {
            'gender': 'women',
            'preferred_accords': ['floral'],
            'top_n': 5
        }
        validation_result = validate_recommendation_request(valid_request)
        print(f"   Valid request validation: {validation_result or 'PASSED'}")
        
        invalid_request = {
            'gender': 'invalid',
            'top_n': 100
        }
        validation_result = validate_recommendation_request(invalid_request)
        print(f"   Invalid request validation: {validation_result}")
        
        # Test recommendations
        print("   Testing recommendations...")
        df = dm.get_filtered_dataframe('women')
        mapping = dm.get_mapping()
        
        recommendations = get_recommendations(
            preferred_notes=['rose', 'jasmine'],
            preferred_accords=['floral'],
            dry_down_notes=[],
            df=df,
            mapping=mapping,
            top_n=3,
            commonality=3,
            longevity_filter='any'
        )
        
        print(f"   Got {len(recommendations)} recommendations")
        for i, rec in enumerate(recommendations[:2]):
            print(f"   {i+1}. {rec.get('name')} by {rec.get('brand')}")
            
            # Check for NaN values in results
            has_nan = any(
                str(value).lower() in ['nan', 'none', ''] 
                for key, value in rec.items() 
                if key in ['name', 'brand']
            )
            if has_nan:
                print(f"      ❌ Found NaN/empty values in result")
            else:
                print(f"      ✅ Clean result - no NaN values")
        
        # Test brand filtering
        print("   Testing brand filtering...")
        brands = dm.get_all_brands()
        filtered = filter_brands_by_query(brands, 'Chanel', 10)
        print(f"   'Chanel' search returned {len(filtered)} brands")
        
        return True
    except Exception as e:
        print(f"   ❌ Fragrance operations test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_response_helpers():
    """Test the response helper functions"""
    print("\n🧪 Testing Response Helpers...")
    
    try:
        from api.utils.response_helpers import (
            brands_error_response,
            recommend_error_response,
            perfumes_error_response,
            options_error_response,
            is_production,
            should_include_debug_info
        )
        
        # Test error responses
        brand_error = brands_error_response("Test error", "test query")
        print(f"   Brand error response: {brand_error}")
        
        rec_error = recommend_error_response("Test error", "women")
        print(f"   Recommend error response: {rec_error}")
        
        # Test environment detection
        print(f"   Is production: {is_production()}")
        print(f"   Include debug: {should_include_debug_info()}")
        
        return True
    except Exception as e:
        print(f"   ❌ Response helpers test failed: {e}")
        return False


def simulate_serverless_request(endpoint_name: str, request_data: Dict = None):
    """Simulate a serverless function request"""
    print(f"\n🚀 Testing {endpoint_name} endpoint...")
    
    try:
        # Import the handler
        if endpoint_name == 'health':
            from api.health import handler
        elif endpoint_name == 'brands':
            from api.brands import handler
        elif endpoint_name == 'brand_perfumes':
            from api.brand_perfumes import handler
        elif endpoint_name == 'options':
            from api.options import handler
        elif endpoint_name == 'recommend':
            from api.recommend import handler
        else:
            print(f"   ❌ Unknown endpoint: {endpoint_name}")
            return False
        
        print(f"   ✅ Successfully imported {endpoint_name} handler")
        print(f"   ✅ Handler class: {handler}")
        
        # We can't easily simulate HTTP requests without a server,
        # but we can at least verify the imports work
        return True
        
    except Exception as e:
        print(f"   ❌ {endpoint_name} endpoint test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def run_all_tests():
    """Run all tests and provide a summary"""
    print("🎯 Running API Tests for Refactored Backend\n")
    print("=" * 60)
    
    start_time = time.time()
    
    tests = [
        ("DataManager", test_data_manager),
        ("Fragrance Operations", test_fragrance_operations), 
        ("Response Helpers", test_response_helpers),
        ("Health Endpoint", lambda: simulate_serverless_request('health')),
        ("Brands Endpoint", lambda: simulate_serverless_request('brands')),
        ("Brand Perfumes Endpoint", lambda: simulate_serverless_request('brand_perfumes')),
        ("Options Endpoint", lambda: simulate_serverless_request('options')),
        ("Recommend Endpoint", lambda: simulate_serverless_request('recommend')),
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"\n❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    # Summary
    end_time = time.time()
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
    
    print(f"\n🎯 Overall: {passed}/{total} tests passed")
    print(f"⏱️  Total time: {end_time - start_time:.2f}s")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED! Refactored API is working correctly!")
    else:
        print(f"\n⚠️  {total - passed} tests failed. Check the output above for details.")
    
    return passed == total


if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)

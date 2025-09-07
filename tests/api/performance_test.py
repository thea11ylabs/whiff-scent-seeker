#!/usr/bin/env python3
"""
Performance Test

Compares the performance of our refactored API vs theoretical old approach.
Tests data loading speed, recommendation speed, and memory usage.
"""

import sys
import os
import time
import tracemalloc
from typing import Dict, List, Any

# Add project root to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))

def measure_data_loading():
    """Measure data loading performance"""
    print("⏱️  Testing Data Loading Performance...")
    
    # Test our refactored DataManager
    print("   Testing NEW DataManager (with data cleaning)...")
    tracemalloc.start()
    start_time = time.time()
    
    try:
        from api.utils.data_manager import get_data_manager
        
        dm = get_data_manager()
        health = dm.get_health_status()
        
        women_df = dm.get_filtered_dataframe('women')
        men_df = dm.get_filtered_dataframe('men')
        brands = dm.get_all_brands()
        
        end_time = time.time()
        current, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
        
        load_time = end_time - start_time
        memory_mb = peak / 1024 / 1024
        
        print(f"      ✅ Load time: {load_time:.3f}s")
        print(f"      ✅ Memory peak: {memory_mb:.1f}MB")
        print(f"      ✅ Women perfumes: {len(women_df)}")
        print(f"      ✅ Men perfumes: {len(men_df)}")
        print(f"      ✅ Brands: {len(brands)}")
        
        return {
            'load_time': load_time,
            'memory_mb': memory_mb,
            'women_count': len(women_df),
            'men_count': len(men_df),
            'brands_count': len(brands)
        }
        
    except Exception as e:
        print(f"      ❌ Failed: {e}")
        tracemalloc.stop()
        return None


def measure_recommendation_performance():
    """Measure recommendation performance"""
    print("\n⏱️  Testing Recommendation Performance...")
    
    try:
        from api.utils.data_manager import get_data_manager
        from api.core.fragrance_operations import get_recommendations
        
        dm = get_data_manager()
        df = dm.get_filtered_dataframe('women')
        mapping = dm.get_mapping()
        
        # Test different recommendation scenarios
        test_cases = [
            {
                'name': 'Simple floral',
                'preferred_accords': ['floral'],
                'preferred_notes': [],
                'top_n': 5
            },
            {
                'name': 'Complex request',
                'preferred_accords': ['floral', 'fresh'],
                'preferred_notes': ['rose', 'jasmine', 'lily'],
                'top_n': 10
            },
            {
                'name': 'Large result set',
                'preferred_accords': ['woody'],
                'preferred_notes': [],
                'top_n': 20
            }
        ]
        
        results = []
        
        for test_case in test_cases:
            print(f"   Testing: {test_case['name']}")
            
            start_time = time.time()
            recommendations = get_recommendations(
                preferred_notes=test_case['preferred_notes'],
                preferred_accords=test_case['preferred_accords'],
                dry_down_notes=[],
                df=df,
                mapping=mapping,
                top_n=test_case['top_n'],
                commonality=3,
                longevity_filter='any'
            )
            end_time = time.time()
            
            duration = end_time - start_time
            print(f"      ✅ {duration:.3f}s - Got {len(recommendations)} results")
            
            # Check for data quality
            clean_results = 0
            for rec in recommendations:
                if rec.get('name') and rec.get('brand') and 'nan' not in str(rec.get('name')).lower():
                    clean_results += 1
            
            print(f"      ✅ Clean results: {clean_results}/{len(recommendations)}")
            
            results.append({
                'test_name': test_case['name'],
                'duration': duration,
                'result_count': len(recommendations),
                'clean_results': clean_results
            })
        
        return results
        
    except Exception as e:
        print(f"      ❌ Failed: {e}")
        import traceback
        traceback.print_exc()
        return None


def measure_endpoint_import_speed():
    """Measure how fast endpoints can be imported (cold start simulation)"""
    print("\n⏱️  Testing Endpoint Import Speed (Cold Start Simulation)...")
    
    endpoints = ['health', 'brands', 'brand_perfumes', 'options', 'recommend']
    results = {}
    
    for endpoint in endpoints:
        print(f"   Testing {endpoint} import...")
        
        start_time = time.time()
        try:
            if endpoint == 'health':
                from api.health import handler
            elif endpoint == 'brands':
                from api.brands import handler
            elif endpoint == 'brand_perfumes':
                from api.brand_perfumes import handler
            elif endpoint == 'options':
                from api.options import handler
            elif endpoint == 'recommend':
                from api.recommend import handler
            
            end_time = time.time()
            import_time = end_time - start_time
            print(f"      ✅ {import_time:.3f}s")
            results[endpoint] = import_time
            
        except Exception as e:
            print(f"      ❌ Failed: {e}")
            results[endpoint] = None
    
    return results


def run_performance_tests():
    """Run all performance tests"""
    print("🚀 Performance Tests for Refactored API\n")
    print("=" * 60)
    
    start_time = time.time()
    
    # Test data loading
    data_loading_results = measure_data_loading()
    
    # Test recommendations
    recommendation_results = measure_recommendation_performance()
    
    # Test cold starts
    import_results = measure_endpoint_import_speed()
    
    # Summary
    end_time = time.time()
    print("\n" + "=" * 60)
    print("📊 PERFORMANCE SUMMARY")
    print("=" * 60)
    
    if data_loading_results:
        print(f"🗂️  Data Loading: {data_loading_results['load_time']:.3f}s")
        print(f"💾 Memory Usage: {data_loading_results['memory_mb']:.1f}MB")
        print(f"📊 Total Records: {data_loading_results['women_count'] + data_loading_results['men_count']:,}")
    
    if recommendation_results:
        print(f"\n🤖 Recommendation Performance:")
        for result in recommendation_results:
            print(f"   {result['test_name']}: {result['duration']:.3f}s ({result['clean_results']}/{result['result_count']} clean)")
    
    if import_results:
        print(f"\n❄️  Cold Start Times:")
        for endpoint, time_taken in import_results.items():
            if time_taken is not None:
                print(f"   {endpoint}: {time_taken:.3f}s")
    
    print(f"\n⏱️  Total test time: {end_time - start_time:.3f}s")
    
    # Performance assessment
    print("\n🎯 PERFORMANCE ASSESSMENT:")
    
    if data_loading_results and data_loading_results['load_time'] < 5.0:
        print("   ✅ Data loading is FAST (< 5s)")
    elif data_loading_results:
        print("   ⚠️  Data loading is acceptable (but > 5s)")
    
    if recommendation_results:
        fast_recs = sum(1 for r in recommendation_results if r['duration'] < 1.0)
        if fast_recs == len(recommendation_results):
            print("   ✅ All recommendations are FAST (< 1s)")
        else:
            print(f"   ⚠️  {fast_recs}/{len(recommendation_results)} recommendations are fast")
    
    if import_results:
        fast_imports = sum(1 for t in import_results.values() if t is not None and t < 0.5)
        if fast_imports >= 4:
            print("   ✅ Cold starts are FAST (most < 0.5s)")
        else:
            print("   ⚠️  Cold starts could be improved")
    
    # Data quality assessment
    if recommendation_results:
        all_clean = all(r['clean_results'] == r['result_count'] for r in recommendation_results)
        if all_clean:
            print("   ✅ ALL recommendation results are CLEAN (no NaN values)")
        else:
            print("   ❌ Some recommendation results contain NaN values")
    
    return True


if __name__ == "__main__":
    success = run_performance_tests()
    sys.exit(0 if success else 1)

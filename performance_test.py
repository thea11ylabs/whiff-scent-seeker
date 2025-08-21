#!/usr/bin/env python3
"""
Performance testing script for Vercel recommend endpoint
Measures cold start, warm execution, and identifies bottlenecks
"""
import time
import json
import requests
import statistics
from typing import Dict, List

# Test URLs
STAGING_URL = "https://whiff-staging.vercel.app"
LOCAL_URL = "http://localhost:8000"

def measure_time(func):
    """Decorator to measure execution time"""
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        end = time.time()
        return result, (end - start) * 1000  # Return result and time in ms
    return wrapper

@measure_time
def test_recommend_endpoint(base_url: str, payload: Dict):
    """Test the recommend endpoint and return response + timing"""
    response = requests.post(
        f"{base_url}/api/recommend",
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=30
    )
    return response.json() if response.ok else {"error": response.text}

def run_performance_tests():
    """Run comprehensive performance tests"""
    
    # Test payloads - from simple to complex
    test_cases = {
        "simple_accords": {
            "gender": "women",
            "preferred_accords": ["floral", "fresh"],
            "preferred_notes": [],
            "dry_down_notes": [],
            "commonality": 3,
            "longevity": "any",
            "top_n": 5,
            "owned_perfumes": []
        },
        "complex_owned_perfumes": {
            "gender": "women", 
            "preferred_accords": [],
            "preferred_notes": [],
            "dry_down_notes": ["sandalwood", "musk"],
            "commonality": 3,
            "longevity": "edp",
            "top_n": 5,
            "owned_perfumes": ["Chanel No 5", "Tom Ford Black Orchid", "Dior Sauvage"]
        },
        "mixed_preferences": {
            "gender": "men",
            "preferred_accords": ["woody", "spicy"],
            "preferred_notes": ["bergamot", "cedar", "vetiver"],
            "dry_down_notes": ["amber"],
            "commonality": 4,
            "longevity": "any",
            "top_n": 10,
            "owned_perfumes": ["Creed Aventus"]
        }
    }
    
    print("🚀 Performance Testing Vercel Recommend Endpoint")
    print("=" * 60)
    
    for test_name, payload in test_cases.items():
        print(f"\n📊 Testing: {test_name}")
        print(f"Payload complexity: {len(str(payload))} chars")
        
        # Test multiple times to get average
        times = []
        errors = []
        
        for i in range(5):  # 5 tests per case
            print(f"  Run {i+1}/5...", end=" ")
            
            try:
                result, exec_time = test_recommend_endpoint(STAGING_URL, payload)
                
                if "error" in result:
                    errors.append(result["error"])
                    print(f"❌ Error: {result['error'][:50]}...")
                else:
                    times.append(exec_time)
                    result_count = len(result.get("results", []))
                    print(f"✅ {exec_time:.0f}ms ({result_count} results)")
                    
            except Exception as e:
                errors.append(str(e))
                print(f"❌ Exception: {str(e)[:50]}...")
        
        if times:
            print(f"  📈 Average: {statistics.mean(times):.0f}ms")
            print(f"  📊 Min/Max: {min(times):.0f}ms / {max(times):.0f}ms")
            print(f"  📉 Std Dev: {statistics.stdev(times) if len(times) > 1 else 0:.0f}ms")
        
        if errors:
            print(f"  ❌ Errors: {len(errors)}/{len(errors) + len(times)}")
    
    # Test cold start vs warm
    print(f"\n🔥 Cold Start vs Warm Performance")
    print("-" * 40)
    
    simple_payload = test_cases["simple_accords"]
    
    # Force cold start by waiting
    print("Waiting 60s for potential cold start...")
    time.sleep(60)
    
    print("Testing cold start...")
    cold_result, cold_time = test_recommend_endpoint(STAGING_URL, simple_payload)
    print(f"❄️  Cold start: {cold_time:.0f}ms")
    
    # Immediate warm requests
    warm_times = []
    for i in range(3):
        result, warm_time = test_recommend_endpoint(STAGING_URL, simple_payload)
        warm_times.append(warm_time)
        print(f"🔥 Warm #{i+1}: {warm_time:.0f}ms")
    
    if warm_times:
        avg_warm = statistics.mean(warm_times)
        print(f"📊 Average warm: {avg_warm:.0f}ms")
        print(f"⚡ Cold vs Warm difference: {cold_time - avg_warm:.0f}ms")

if __name__ == "__main__":
    run_performance_tests()

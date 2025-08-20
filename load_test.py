#!/usr/bin/env python3
"""
Load test script for the Whiff Scent Seeker recommendation endpoint.
Tests concurrent requests with realistic payloads and measures performance.
"""

import asyncio
import aiohttp
import time
import json
import statistics
from typing import List, Dict, Any
import argparse

# Test payload configurations
TEST_PAYLOADS = [
    {
        "gender": "women",
        "owned_perfumes": ["Chanel No 5", "Tom Ford Black Orchid"],
        "preferred_accords": ["floral", "oriental", "woody"],
        "preferred_notes": ["rose", "vanilla", "sandalwood"],
        "dry_down_notes": ["musk", "amber"],
        "longevity_filter": "moderate_to_long_lasting"
    },
    {
        "gender": "men", 
        "owned_perfumes": ["Acqua Di Gio", "Bleu de Chanel"],
        "preferred_accords": ["aquatic", "citrus", "woody"],
        "preferred_notes": ["bergamot", "cedar", "vetiver"],
        "dry_down_notes": ["ambergris", "white musk"],
        "longevity_filter": "long_lasting"
    },
    {
        "gender": "unisex",
        "owned_perfumes": ["CK All", "Le Labo Santal 33"],
        "preferred_accords": ["gourmand", "green", "spicy"],
        "preferred_notes": ["vanilla", "cardamom", "sage"],
        "dry_down_notes": ["tonka bean", "cedar"],
        "longevity_filter": "very_long_lasting"
    }
]

class LoadTester:
    def __init__(self, base_url: str, num_requests: int = 2000, concurrent_limit: int = 100):
        self.base_url = base_url.rstrip('/')
        self.num_requests = num_requests
        self.concurrent_limit = concurrent_limit
        self.results = []
        self.errors = []
        
    async def make_request(self, session: aiohttp.ClientSession, payload: Dict[str, Any], request_id: int) -> Dict[str, Any]:
        """Make a single recommendation request and measure performance"""
        start_time = time.time()
        
        try:
            async with session.post(
                f"{self.base_url}/api/recommend",
                json=payload,
                timeout=aiohttp.ClientTimeout(total=15)  # 15s timeout for cold starts
            ) as response:
                end_time = time.time()
                response_time = end_time - start_time
                
                result = {
                    'request_id': request_id,
                    'status_code': response.status,
                    'response_time': response_time,
                    'payload_gender': payload.get('gender'),
                    'success': response.status == 200
                }
                
                if response.status == 200:
                    try:
                        data = await response.json()
                        result['num_recommendations'] = len(data.get('recommendations', []))
                    except:
                        result['num_recommendations'] = 0
                else:
                    result['error_text'] = await response.text()
                    
                return result
                
        except asyncio.TimeoutError:
            return {
                'request_id': request_id,
                'status_code': 0,
                'response_time': time.time() - start_time,
                'payload_gender': payload.get('gender'),
                'success': False,
                'error': 'Timeout'
            }
        except Exception as e:
            return {
                'request_id': request_id,
                'status_code': 0,
                'response_time': time.time() - start_time,
                'payload_gender': payload.get('gender'),
                'success': False,
                'error': str(e)
            }
    
    async def run_batch(self, session: aiohttp.ClientSession, batch_requests: List[Dict]) -> None:
        """Run a batch of concurrent requests"""
        tasks = []
        for req in batch_requests:
            task = self.make_request(session, req['payload'], req['id'])
            tasks.append(task)
        
        batch_results = await asyncio.gather(*tasks, return_exceptions=True)
        
        for result in batch_results:
            if isinstance(result, Exception):
                self.errors.append(str(result))
            else:
                self.results.append(result)
    
    async def run_load_test(self) -> Dict[str, Any]:
        """Run the complete load test"""
        print(f"Starting load test with {self.num_requests} requests, {self.concurrent_limit} concurrent")
        print(f"Target endpoint: {self.base_url}/api/recommend")
        
        # Prepare requests with rotating payloads
        requests = []
        for i in range(self.num_requests):
            payload = TEST_PAYLOADS[i % len(TEST_PAYLOADS)]
            requests.append({'id': i, 'payload': payload})
        
        # Create session with appropriate connector limits
        connector = aiohttp.TCPConnector(limit=self.concurrent_limit * 2, limit_per_host=self.concurrent_limit)
        timeout = aiohttp.ClientTimeout(total=30)
        
        start_time = time.time()
        
        async with aiohttp.ClientSession(connector=connector, timeout=timeout) as session:
            # Run requests in batches to respect concurrent limits
            for i in range(0, len(requests), self.concurrent_limit):
                batch = requests[i:i + self.concurrent_limit]
                await self.run_batch(session, batch)
                
                # Progress update
                completed = min(i + self.concurrent_limit, len(requests))
                print(f"Completed: {completed}/{self.num_requests} requests")
        
        total_time = time.time() - start_time
        
        return self.analyze_results(total_time)
    
    def analyze_results(self, total_time: float) -> Dict[str, Any]:
        """Analyze the load test results"""
        successful_requests = [r for r in self.results if r['success']]
        failed_requests = [r for r in self.results if not r['success']]
        
        response_times = [r['response_time'] for r in successful_requests]
        
        analysis = {
            'total_requests': len(self.results),
            'successful_requests': len(successful_requests),
            'failed_requests': len(failed_requests),
            'success_rate': len(successful_requests) / len(self.results) * 100 if self.results else 0,
            'total_time': total_time,
            'requests_per_second': len(self.results) / total_time if total_time > 0 else 0,
            'errors': len(self.errors)
        }
        
        if response_times:
            analysis.update({
                'avg_response_time': statistics.mean(response_times),
                'median_response_time': statistics.median(response_times),
                'min_response_time': min(response_times),
                'max_response_time': max(response_times),
                'p95_response_time': self.percentile(response_times, 95),
                'p99_response_time': self.percentile(response_times, 99),
                'cold_start_violations': len([rt for rt in response_times if rt > 10.0])
            })
        
        # Status code breakdown
        status_codes = {}
        for result in self.results:
            code = result['status_code']
            status_codes[code] = status_codes.get(code, 0) + 1
        analysis['status_code_breakdown'] = status_codes
        
        # Gender breakdown
        gender_performance = {}
        for result in successful_requests:
            gender = result['payload_gender']
            if gender not in gender_performance:
                gender_performance[gender] = []
            gender_performance[gender].append(result['response_time'])
        
        for gender, times in gender_performance.items():
            if times:
                gender_performance[gender] = {
                    'count': len(times),
                    'avg_time': statistics.mean(times),
                    'max_time': max(times)
                }
        
        analysis['gender_performance'] = gender_performance
        
        return analysis
    
    @staticmethod
    def percentile(data: List[float], p: float) -> float:
        """Calculate percentile"""
        sorted_data = sorted(data)
        index = (len(sorted_data) - 1) * p / 100
        lower = int(index)
        upper = lower + 1
        weight = index - lower
        
        if upper >= len(sorted_data):
            return sorted_data[-1]
        
        return sorted_data[lower] * (1 - weight) + sorted_data[upper] * weight

def print_results(analysis: Dict[str, Any]):
    """Print formatted results"""
    print("\n" + "="*60)
    print("LOAD TEST RESULTS")
    print("="*60)
    
    print(f"Total Requests: {analysis['total_requests']}")
    print(f"Successful: {analysis['successful_requests']} ({analysis['success_rate']:.1f}%)")
    print(f"Failed: {analysis['failed_requests']}")
    print(f"Total Time: {analysis['total_time']:.2f}s")
    print(f"Requests/Second: {analysis['requests_per_second']:.2f}")
    
    if 'avg_response_time' in analysis:
        print(f"\nResponse Time Statistics:")
        print(f"  Average: {analysis['avg_response_time']:.3f}s")
        print(f"  Median: {analysis['median_response_time']:.3f}s")
        print(f"  Min: {analysis['min_response_time']:.3f}s")
        print(f"  Max: {analysis['max_response_time']:.3f}s")
        print(f"  95th percentile: {analysis['p95_response_time']:.3f}s")
        print(f"  99th percentile: {analysis['p99_response_time']:.3f}s")
        
        cold_start_violations = analysis.get('cold_start_violations', 0)
        print(f"\nCold Start Analysis:")
        print(f"  Requests > 10s: {cold_start_violations}")
        print(f"  Cold start compliance: {((analysis['successful_requests'] - cold_start_violations) / analysis['successful_requests'] * 100):.1f}%" if analysis['successful_requests'] > 0 else "N/A")
    
    print(f"\nStatus Code Breakdown:")
    for code, count in analysis.get('status_code_breakdown', {}).items():
        print(f"  {code}: {count}")
    
    print(f"\nGender Performance:")
    for gender, perf in analysis.get('gender_performance', {}).items():
        if isinstance(perf, dict):
            print(f"  {gender}: {perf['count']} requests, avg {perf['avg_time']:.3f}s, max {perf['max_time']:.3f}s")

async def main():
    parser = argparse.ArgumentParser(description='Load test the recommendation endpoint')
    parser.add_argument('--url', default='https://whiff-staging.vercel.app', help='Base URL to test')
    parser.add_argument('--requests', type=int, default=2000, help='Number of requests to send')
    parser.add_argument('--concurrent', type=int, default=100, help='Concurrent request limit')
    
    args = parser.parse_args()
    
    tester = LoadTester(args.url, args.requests, args.concurrent)
    analysis = await tester.run_load_test()
    print_results(analysis)
    
    # Save detailed results
    with open('load_test_results.json', 'w') as f:
        json.dump(analysis, f, indent=2)
    
    print(f"\nDetailed results saved to: load_test_results.json")

if __name__ == "__main__":
    asyncio.run(main())

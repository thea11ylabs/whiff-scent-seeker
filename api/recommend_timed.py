from http.server import BaseHTTPRequestHandler
import json
import os
import pandas as pd
import random
import re
import time
from urllib.parse import urlparse, parse_qs
import sys
import logging

# Add project root to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("recommend_timed")

# Import the REAL recommendation engine from main API
try:
    from app.recommender.fragrance_recommender import (
        load_relational_mapping,
        extract_all_notes,
        recommend_with_weighted_signals,
    )
except ImportError:
    sys.path.insert(0, os.path.dirname(__file__))
    from app.recommender.fragrance_recommender import (
        load_relational_mapping,
        extract_all_notes,
        recommend_with_weighted_signals,
    )

# Global data cache
_data_cache = {"women": None, "men": None, "mapping": None, "loaded": False}
_timing_stats = {}

def time_operation(name):
    """Decorator to time operations"""
    def decorator(func):
        def wrapper(*args, **kwargs):
            start = time.time()
            result = func(*args, **kwargs)
            duration = (time.time() - start) * 1000
            _timing_stats[name] = _timing_stats.get(name, [])
            _timing_stats[name].append(duration)
            logger.info(f"⏱️  {name}: {duration:.1f}ms")
            return result
        return wrapper
    return decorator

@time_operation("csv_loading")
def load_csv_data():
    """Load CSV data if not already loaded - using SAME logic as main.py"""
    if _data_cache["loaded"]:
        return
    
    try:
        start_total = time.time()
        
        # File paths - SAME as main.py
        api_dir = os.path.dirname(__file__)
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        mapping_file = os.path.join(api_dir, "app/recommender/relational_mapping.py")
        
        # Time CSV loading
        start_csv = time.time()
        _data_cache["women"] = pd.read_csv(women_csv, encoding='utf-8-sig').dropna(subset=['main_accords', 'name', 'by'])
        women_time = (time.time() - start_csv) * 1000
        logger.info(f"📊 Women's CSV loaded: {women_time:.1f}ms ({len(_data_cache['women'])} rows)")
        
        start_csv = time.time()
        _data_cache["men"] = pd.read_csv(men_csv, encoding='utf-8-sig').dropna(subset=['main_accords', 'name', 'by'])
        men_time = (time.time() - start_csv) * 1000
        logger.info(f"📊 Men's CSV loaded: {men_time:.1f}ms ({len(_data_cache['men'])} rows)")
        
        # Time mapping loading
        start_mapping = time.time()
        _data_cache["mapping"] = load_relational_mapping(mapping_file)
        mapping_time = (time.time() - start_mapping) * 1000
        logger.info(f"🗂️  Mapping loaded: {mapping_time:.1f}ms")
        
        _data_cache["loaded"] = True
        
        total_time = (time.time() - start_total) * 1000
        logger.info(f"🚀 Total data loading: {total_time:.1f}ms")
        
    except Exception as e:
        logger.error(f"Error loading CSV data: {e}")
        raise Exception(f"CSV data loading failed: {e}")

@time_operation("recommendation_engine")
def timed_recommend_with_weighted_signals(*args, **kwargs):
    """Timed wrapper for the recommendation engine"""
    return recommend_with_weighted_signals(*args, **kwargs)

@time_operation("data_filtering")
def filter_dataframe(df, gender):
    """Time the dataframe filtering operation"""
    if 'sex' in df.columns:
        return df[df['sex'].isin([gender, 'unisex'])]
    return df

@time_operation("longevity_processing")
def process_longevity(results):
    """Time the longevity processing"""
    for r in results:
        name = r.get("name", "").lower()
        # Use regex with word boundaries to avoid false positives like "Edition" matching "edt"
        if re.search(r'\bedt\b|toilette', name):
            r["longevity"] = 1
        elif re.search(r'\bparfum\b|\bextrait\b', name):
            r["longevity"] = 3
        else:
            r["longevity"] = 2
    return results

@time_operation("deduplication_and_links")
def deduplicate_and_add_links(results, filtered_df, top_n):
    """Time the deduplication and link addition process"""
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
                if 'link' in row and pd.notna(row['link']) and str(row['link']).strip():
                    r["link"] = str(row['link']).strip()
                elif 'matched_parfumo_url' in row and pd.notna(row['matched_parfumo_url']) and str(row['matched_parfumo_url']).strip():
                    r["link"] = str(row['matched_parfumo_url']).strip()
                else:
                    brand_slug = r["brand"].lower().replace(" ", "-")
                    name_slug = r["name"].lower().replace(" ", "-").replace("-edt", "").replace("-edp", "").replace("-parfum", "").strip("-")
                    r["link"] = ""
            else:
                brand_slug = r["brand"].lower().replace(" ", "-")
                name_slug = r["name"].lower().replace(" ", "-").replace("-edt", "").replace("-edp", "").replace("-parfum", "").strip("-")
                r["link"] = ""
            
            # Remove debug scores if running on production Vercel
            if os.getenv("VERCEL_ENV"):
                r.pop("score_accord", None)
                r.pop("score_notes", None)
            
            unique.append(r)
    
    return unique[:top_n]

class handler(BaseHTTPRequestHandler):
    def _set_cors_headers(self):
        """Set consistent CORS headers for all responses"""
        origin = self.headers.get('Origin')
        try:
            from utils.cors import set_cors_headers
            set_cors_headers(self, origin)
        except ImportError:
            # Fallback to basic CORS if utils not available
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
    
    def do_POST(self):
        request_start = time.time()
        
        # Load data if needed
        load_csv_data()
        data_load_time = (time.time() - request_start) * 1000
        
        try:
            # Time request parsing
            parse_start = time.time()
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            request_data = json.loads(post_data.decode('utf-8'))
            parse_time = (time.time() - parse_start) * 1000
            logger.info(f"📥 Request parsing: {parse_time:.1f}ms")
            
            # Extract request parameters
            gender = request_data.get('gender', 'women')
            preferred_accords = request_data.get('preferred_accords', [])
            preferred_notes = request_data.get('preferred_notes', [])
            top_n = min(request_data.get('top_n', 10), 20)  # Cap at 20
            
            if gender not in ['women', 'men']:
                gender = 'women'
            
            df = _data_cache[gender]
            if df is None or df.empty:
                raise Exception(f"{gender} data not available")
            
            # Extract ALL parameters like main.py
            dry_down_notes = request_data.get('dry_down_notes', [])
            commonality = request_data.get('commonality', 3)
            longevity = request_data.get('longevity', 'any')
            owned_perfumes = request_data.get('owned_perfumes', [])
            
            # EXACT validation from main.py
            if not (preferred_accords or preferred_notes or owned_perfumes):
                raise Exception("Please provide at least one preference (accords, notes, or owned perfumes)")
            
            # Filter dataframe
            filtered_df = filter_dataframe(df, gender)
            
            # Use the REAL recommendation engine from main.py
            results = timed_recommend_with_weighted_signals(
                preferred_notes=preferred_notes,
                preferred_accords=preferred_accords,
                dry_down_notes=dry_down_notes[:3],
                df=filtered_df,
                mapping=_data_cache["mapping"],
                top_n=top_n * 2,
                commonality_preference_1_to_5=commonality,
                owned_perfumes=owned_perfumes,
            )
            
            # Process longevity
            results = process_longevity(results)
            
            if longevity != "any":
                target = {"edt": 1, "edp": 2, "extrait": 3}[longevity]
                results = [r for r in results if r["longevity"] == target]
            
            # Deduplicate and add links
            unique = deduplicate_and_add_links(results, filtered_df, top_n)
            
            # Transform to match RecommendItem schema
            format_start = time.time()
            formatted_results = []
            for r in unique:
                formatted_item = {
                    "name": r.get("name", ""),
                    "brand": r.get("brand", ""),
                    "sex": r.get("sex"),
                    "main_accords": r.get("main_accords"),
                    "top_notes": r.get("top_notes"),
                    "middle_notes": r.get("middle_notes"),
                    "base_notes": r.get("base_notes"),
                    "total_rating": r.get("total_rating"),
                    "score_total": r.get("score_total", 0.0),
                    "score_accord": r.get("score_accord"),
                    "score_notes": r.get("score_notes"),
                    "user_rating": r.get("user_rating", 0.0),
                    "w_comm": r.get("w_comm", 0.0),
                    "w_long": r.get("w_long"),
                    "longevity": r.get("longevity"),
                    "link": r.get("link")
                }
                formatted_results.append(formatted_item)
            format_time = (time.time() - format_start) * 1000
            logger.info(f"📦 Response formatting: {format_time:.1f}ms")
            
            response = {
                "gender": gender,
                "results": formatted_results
            }
            
            # Total request time
            total_time = (time.time() - request_start) * 1000
            logger.info(f"🏁 Total request time: {total_time:.1f}ms")
            logger.info(f"📊 Timing breakdown: Data={data_load_time:.1f}ms, Parse={parse_time:.1f}ms, Format={format_time:.1f}ms")
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            total_time = (time.time() - request_start) * 1000
            logger.error(f"Recommendation failed after {total_time:.1f}ms: {str(e)}")
            
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            error_response = {
                "error": f"Recommendation failed: {str(e)}",
                "gender": "women",
                "results": []
            }
            
            self.wfile.write(json.dumps(error_response).encode())
    
    def do_GET(self):
        # Return timing stats for analysis
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self._set_cors_headers()
        self.end_headers()
        
        stats = {}
        for op, times in _timing_stats.items():
            if times:
                stats[op] = {
                    "avg_ms": sum(times) / len(times),
                    "min_ms": min(times),
                    "max_ms": max(times),
                    "count": len(times)
                }
        
        response = {
            "message": "Performance timing statistics",
            "timing_stats": stats,
            "data_cache_status": {
                "loaded": _data_cache["loaded"],
                "women_rows": len(_data_cache["women"]) if _data_cache["women"] is not None else 0,
                "men_rows": len(_data_cache["men"]) if _data_cache["men"] is not None else 0
            }
        }
        
        self.wfile.write(json.dumps(response, indent=2).encode())
    
    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

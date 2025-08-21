from http.server import BaseHTTPRequestHandler
import json
import os
import pandas as pd
import random
from urllib.parse import urlparse, parse_qs
import sys

# Add project root to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Global data cache
_data_cache = {"women": None, "men": None, "loaded": False, "brands_cache": None}

def load_csv_data():
    """Load CSV data if not already loaded"""
    if _data_cache["loaded"]:
        return
    
    try:
        # File paths
        api_dir = os.path.dirname(__file__)
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        
        # Use master_parfumo.csv if individual files don't exist
        if not os.path.exists(women_csv):
            master_csv = os.path.join(os.path.dirname(api_dir), "..", "master_parfumo.csv")
            if os.path.exists(master_csv):
                df = pd.read_csv(master_csv, encoding='utf-8-sig')
                # Split by gender
                _data_cache["women"] = df[df['sex'].isin(['women', 'unisex'])].dropna(subset=['name', 'by'])
                _data_cache["men"] = df[df['sex'].isin(['men', 'unisex'])].dropna(subset=['name', 'by'])
            else:
                raise FileNotFoundError("No CSV data files found")
        else:
            # Load individual files
            _data_cache["women"] = pd.read_csv(women_csv, encoding='utf-8-sig').dropna(subset=['name', 'by'])
            _data_cache["men"] = pd.read_csv(men_csv, encoding='utf-8-sig').dropna(subset=['name', 'by'])
        
        _data_cache["loaded"] = True
        
    except Exception as e:
        # Always log critical errors
        print(f"Error loading CSV data: {e}")
        # Do not create mock data - let it fail properly
        raise Exception(f"CSV data loading failed: {e}")

def get_all_brands():
    """Extract all brands from loaded CSV data"""
    if _data_cache["brands_cache"]:
        return _data_cache["brands_cache"]
    
    if _data_cache["women"] is None or _data_cache["men"] is None:
        return []
    
    brand_counts = {}
    
    # Process both datasets
    for df in [_data_cache["women"], _data_cache["men"]]:
        for _, row in df.iterrows():
            brand_name = row.get('by')
            if isinstance(brand_name, str) and brand_name.strip():
                brand_name = brand_name.strip()
                brand_counts[brand_name] = brand_counts.get(brand_name, 0) + 1
    
    # Convert to sorted list
    brands = [{"name": brand, "count": count} 
              for brand, count in brand_counts.items() if count > 0]
    brands.sort(key=lambda x: x["count"], reverse=True)
    
    _data_cache["brands_cache"] = brands
    return brands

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
    def do_GET(self):
        # Load data if needed
        load_csv_data()
        
        # Parse URL and query parameters
        parsed_url = urlparse(self.path)
        query_params = parse_qs(parsed_url.query)
        
        search_query = query_params.get('q', [''])[0].strip()
        try:
            limit = min(int(query_params.get('limit', ['50'])[0]), 200)  # Cap at 200
        except (ValueError, IndexError):
            limit = 50  # Default fallback
        
        try:
            all_brands = get_all_brands()
            
            # Filter by search query if provided
            if search_query:
                query_lower = search_query.lower()
                filtered_brands = [
                    brand for brand in all_brands 
                    if query_lower in brand["name"].lower()
                ]
                # Sort by relevance: starts with query first, then contains
                filtered_brands.sort(key=lambda x: (
                    not x["name"].lower().startswith(query_lower),
                    -x["count"]
                ))
            else:
                filtered_brands = all_brands
            
            # Apply limit
            result_brands = filtered_brands[:limit]
            
            response = {
                "brands": result_brands,
                "total": len(filtered_brands),
                "query": search_query if search_query else None
            }
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            error_response = {
                "error": f"Brand search failed: {str(e)}",
                "brands": [],
                "total": 0,
                "query": search_query
            }
            
            self.wfile.write(json.dumps(error_response).encode())
    
    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

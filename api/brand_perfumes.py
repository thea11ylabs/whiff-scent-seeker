from http.server import BaseHTTPRequestHandler
import json
import os
import pandas as pd
from urllib.parse import urlparse, parse_qs, unquote
import sys

# Add project root to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from utils.logger import setup_logger
    logger = setup_logger("brand_perfumes")
except ImportError:
    import logging
    logging.basicConfig(level=logging.WARNING if os.getenv("VERCEL_ENV") == "production" else logging.DEBUG)
    logger = logging.getLogger("brand_perfumes")

# Global data cache
_data_cache = {"women": None, "men": None, "loaded": False}

def load_csv_data():
    """Load CSV data if not already loaded"""
    if _data_cache["loaded"]:
        return
    
    try:
        logger.debug("Loading CSV data...")
        # File paths
        api_dir = os.path.dirname(__file__)
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        
        # Use master_parfumo.csv if individual files don't exist
        if not os.path.exists(women_csv):
            logger.debug("Individual CSV files not found, trying master CSV...")
            master_csv = os.path.join(os.path.dirname(api_dir), "..", "master_parfumo.csv")
            if os.path.exists(master_csv):
                logger.debug(f"Loading master CSV: {master_csv}")
                df = pd.read_csv(master_csv, encoding='utf-8-sig')
                # Split by gender
                _data_cache["women"] = df[df['sex'].isin(['women', 'unisex'])].dropna(subset=['name', 'by'])
                _data_cache["men"] = df[df['sex'].isin(['men', 'unisex'])].dropna(subset=['name', 'by'])
                logger.info(f"Loaded {len(_data_cache['women'])} women's perfumes, {len(_data_cache['men'])} men's perfumes")
            else:
                raise FileNotFoundError("No CSV data files found")
        else:
            # Load individual files
            logger.debug(f"Loading individual CSV files: {women_csv}, {men_csv}")
            _data_cache["women"] = pd.read_csv(women_csv, encoding='utf-8-sig').dropna(subset=['name', 'by'])
            _data_cache["men"] = pd.read_csv(men_csv, encoding='utf-8-sig').dropna(subset=['name', 'by'])
            logger.info(f"Loaded {len(_data_cache['women'])} women's perfumes, {len(_data_cache['men'])} men's perfumes")
        
        _data_cache["loaded"] = True
        logger.info("CSV data loaded successfully")
        
    except Exception as e:
        logger.error(f"Error loading CSV data: {e}")
        raise Exception(f"CSV data loading failed: {e}")

def get_brand_perfumes(brand_name, gender=None, limit=100):
    """Get perfumes for a specific brand with logging"""
    logger.debug(f"Searching for brand: '{brand_name}', gender: {gender}, limit: {limit}")
    
    if _data_cache["women"] is None or _data_cache["men"] is None:
        logger.debug("No data available in cache")
        return []
    
    # Combine datasets or use specific gender - EXACT same as main.py
    if gender and gender in ['women', 'men']:
        dfs = [_data_cache[gender]]
        logger.debug(f"Using {gender} dataset only")
    else:
        dfs = [_data_cache["women"], _data_cache["men"]]
        logger.debug("Using both women and men datasets")
    
    perfumes = []
    brand_lower = brand_name.lower().strip()
    logger.debug(f"Searching for brand (lowercase): '{brand_lower}'")
    
    for df in dfs:
        # Filter by brand name - EXACT same logic as main.py
        brand_matches = df[
            df['by'].str.lower().str.contains(brand_lower, na=False, regex=False) |
            df['by'].str.lower().str.strip().eq(brand_lower)
        ]
        
        logger.debug(f"Found {len(brand_matches)} matches in dataset with {len(df)} total perfumes")
        
        for _, row in brand_matches.iterrows():
            perfume_name = row.get('name')
            if isinstance(perfume_name, str) and perfume_name.strip():
                perfumes.append({
                    "name": perfume_name.strip(),
                    "brand": row.get('by', '').strip(),
                    "gender": row.get('sex', 'unisex')
                })
    
    logger.debug(f"Found {len(perfumes)} total perfumes before deduplication")
    
    # Remove duplicates and sort - EXACT same as main.py
    seen = set()
    unique_perfumes = []
    for perfume in perfumes:
        key = f"{perfume['name'].lower()}_{perfume['brand'].lower()}"
        if key not in seen:
            seen.add(key)
            unique_perfumes.append(perfume)
    
    # Sort by name and limit results
    unique_perfumes.sort(key=lambda x: x['name'].lower())
    result_perfumes = unique_perfumes[:limit]
    
    logger.debug(f"Returning {len(result_perfumes)} unique perfumes after deduplication and limit")
    return result_perfumes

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
        logger.debug(f"Incoming request: {self.path}")
        logger.debug(f"Raw query string: {urlparse(self.path).query}")
        
        # Load data if needed
        load_csv_data()
        
        # Parse URL and query parameters
        parsed_url = urlparse(self.path)
        query_params = parse_qs(parsed_url.query)
        logger.debug(f"Parsed query params: {query_params}")
        
        # Extract brand name from query parameter (set by vercel.json rewrite)
        brand_name = query_params.get('brand', [''])[0].strip()
        logger.debug(f"Extracted brand name: '{brand_name}'")
        
        if not brand_name:
            logger.warning("Brand name is missing in request")
            self.send_response(400)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            error_response = {
                "error": "Brand name is required",
                "brand": "",
                "perfumes": [],
                "total": 0,
                "returned": 0
            }
            
            self.wfile.write(json.dumps(error_response).encode())
            return
        
        # Extract other parameters
        gender = query_params.get('gender', [None])[0]
        if gender not in ['women', 'men']:
            gender = None
        
        limit = min(int(query_params.get('limit', ['100'])[0]), 500)  # Cap at 500
        logger.debug(f"Final params - brand: '{brand_name}', gender: {gender}, limit: {limit}")
        
        try:
            perfumes = get_brand_perfumes(brand_name, gender, limit)
            
            response = {
                "brand": brand_name,
                "perfumes": perfumes,
                "total": len(perfumes),
                "returned": len(perfumes)
            }
            
            logger.info(f"SUCCESS: Returning {len(perfumes)} perfumes for brand '{brand_name}'")
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            logger.error(f"Brand perfumes fetch failed: {str(e)}")
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            error_response = {
                "error": f"Brand perfumes fetch failed: {str(e)}",
                "brand": brand_name,
                "perfumes": [],
                "total": 0,
                "returned": 0
            }
            
            self.wfile.write(json.dumps(error_response).encode())
    
    def do_OPTIONS(self):
        logger.debug("OPTIONS request received")
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

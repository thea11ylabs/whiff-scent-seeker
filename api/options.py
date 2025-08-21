from http.server import BaseHTTPRequestHandler
import json
import os
import pandas as pd
from urllib.parse import urlparse, parse_qs
import sys

# Add project root to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Global data cache
_data_cache = {"women": None, "men": None, "loaded": False}

def load_csv_data():
    """Load CSV data if not already loaded"""
    if _data_cache["loaded"]:
        return
    
    try:
        # File paths
        api_dir = os.path.dirname(__file__)
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        
        # Use fragrancenet_master_df.csv if individual files don't exist
        if not os.path.exists(women_csv):
            master_csv = os.path.join(os.path.dirname(api_dir), "fragrancenet_master_df.csv")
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
        print(f"Error loading CSV data: {e}")
        # Do not create mock data - let it fail properly
        raise Exception(f"CSV data loading failed: {e}")

def extract_all_notes(df):
    """Extract all notes from the dataframe"""
    all_notes = set()
    note_columns = ['top_notes', 'middle_notes', 'base_notes']
    
    for col in note_columns:
        if col in df.columns:
            for val in df[col].astype(str).fillna(""):
                if val and val != "nan":
                    for token in val.split(","):
                        tok = token.strip().lower()
                        if tok and len(tok) > 1:
                            all_notes.add(tok)
    
    return sorted(all_notes)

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
        gender = query_params.get('gender', ['women'])[0]
        
        if gender not in ['women', 'men']:
            gender = 'women'
        
        try:
            df = _data_cache[gender]
            if df is None or df.empty:
                raise Exception(f"{gender} data not available")
            
            # Extract accords from main_accords column
            accords_set = set()
            if 'main_accords' in df.columns:
                for val in df["main_accords"].astype(str).fillna(""):
                    if val and val != "nan":
                        for token in val.split(","):
                            tok = token.strip().lower()
                            if tok and len(tok) > 1:
                                accords_set.add(tok)
            
            # Extract notes
            notes = extract_all_notes(df)
            
            # Extract perfume names
            perfume_names = []
            if 'name' in df.columns:
                for name in df["name"].dropna().unique():
                    if isinstance(name, str) and name.strip():
                        perfume_names.append(name.strip())
            
            response = {
                "gender": gender,
                "accords": sorted(accords_set),
                "notes": notes,
                "perfume_names": sorted(perfume_names)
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
                "error": f"Options fetch failed: {str(e)}",
                "gender": gender,
                "accords": [],
                "notes": [],
                "perfume_names": []
            }
            
            self.wfile.write(json.dumps(error_response).encode())
    
    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

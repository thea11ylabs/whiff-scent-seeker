from http.server import BaseHTTPRequestHandler
import json
import os
import pandas as pd
import random
import re
from urllib.parse import urlparse, parse_qs
import sys
import logging

# Add project root to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Setup logging
try:
    from utils.logger import setup_logger
    logger = setup_logger("recommend")
except ImportError:
    logging.basicConfig(level=logging.WARNING if os.getenv("VERCEL_ENV") == "production" else logging.DEBUG)
    logger = logging.getLogger("recommend")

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

def load_csv_data():
    """Load CSV data if not already loaded - using SAME logic as main.py"""
    if _data_cache["loaded"]:
        return
    
    try:
        # File paths - SAME as main.py
        api_dir = os.path.dirname(__file__)
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        mapping_file = os.path.join(api_dir, "app/recommender/relational_mapping.py")
        
        # Load CSV data EXACTLY like main.py
        _data_cache["women"] = pd.read_csv(women_csv, encoding='utf-8-sig').dropna(subset=['main_accords', 'name', 'by'])
        _data_cache["men"] = pd.read_csv(men_csv, encoding='utf-8-sig').dropna(subset=['main_accords', 'name', 'by'])
        _data_cache["mapping"] = load_relational_mapping(mapping_file)
        
        _data_cache["loaded"] = True
        
    except Exception as e:
        logger.error(f"Error loading CSV data: {e}")
        raise Exception(f"CSV data loading failed: {e}")

def simple_recommend(df, preferred_accords=None, preferred_notes=None, owned_perfumes=None, exclude_perfumes=None, top_n=10):
    """Simplified recommendation logic using string matching"""
    if df.empty:
        return []
    
    preferred_accords = preferred_accords or []
    preferred_notes = preferred_notes or []
    owned_perfumes = owned_perfumes or []
    exclude_perfumes = exclude_perfumes or []
    
    # If only owned_perfumes provided, extract accords/notes from them
    if owned_perfumes and not preferred_accords and not preferred_notes:
        for owned_perfume in owned_perfumes:
            owned_perfume_lower = owned_perfume.lower()
            # Find the owned perfume in the dataset
            for _, owned_row in df.iterrows():
                if str(owned_row.get('name', '')).lower() == owned_perfume_lower:
                    # Extract accords from owned perfume
                    if 'main_accords' in owned_row and str(owned_row['main_accords']) != 'nan':
                        for accord in str(owned_row['main_accords']).split(','):
                            accord_clean = accord.strip().lower()
                            if accord_clean and accord_clean not in preferred_accords:
                                preferred_accords.append(accord_clean)
                    
                    # Extract notes from owned perfume
                    note_columns = ['top_notes', 'middle_notes', 'base_notes']
                    for col in note_columns:
                        if col in owned_row and str(owned_row[col]) != 'nan':
                            for note in str(owned_row[col]).split(','):
                                note_clean = note.strip().lower()
                                if note_clean and note_clean not in preferred_notes:
                                    preferred_notes.append(note_clean)
                    break
    
    results = []
    for _, row in df.iterrows():
        # Skip excluded perfumes
        perfume_name = str(row.get('name', ''))
        if perfume_name in exclude_perfumes:
            continue
            
        score = 0.5  # Base score
        
        # Score based on accords
        if preferred_accords and 'main_accords' in row:
            main_accords = str(row['main_accords']).lower()
            for accord in preferred_accords:
                if accord.lower() in main_accords:
                    score += 0.2
        
        # Score based on notes
        if preferred_notes:
            note_columns = ['top_notes', 'middle_notes', 'base_notes']
            for col in note_columns:
                if col in row:
                    notes_text = str(row[col]).lower()
                    for note in preferred_notes:
                        if note.lower() in notes_text:
                            score += 0.15
        
        # Add some randomness for variety
        score += random.uniform(0, 0.2)
        
        # Parse rating if available
        user_rating = 7.0  # Default rating
        if 'total_rating' in row and row['total_rating']:
            try:
                user_rating = float(str(row['total_rating']).replace(',', '.'))
            except:
                user_rating = 7.0
        
        result = {
            "name": str(row.get('name', '')),
            "brand": str(row.get('by', '')),
            "sex": str(row.get('sex', 'unisex')),
            "main_accords": str(row.get('main_accords', '')),
            "top_notes": str(row.get('top_notes', '')),
            "middle_notes": str(row.get('middle_notes', '')),
            "base_notes": str(row.get('base_notes', '')),
            #TODO: remove random value added to total rating to avoid 0 ratings
            "total_rating": str(row.get('total_rating', '7.0')),
            "score_total": score,
            "user_rating": user_rating,
            "w_comm": random.uniform(0.5, 1.0),
            "link": str(row.get('link', ''))
        }
        
        # Add FragranceNet link if missing
        if not result["link"] or result["link"] == 'nan':
            brand_slug = result["brand"].lower().replace(" ", "-").replace("&", "and")
            name_slug = result["name"].lower().replace(" ", "-").replace("&", "and")
            result["link"] = f"https://www.fragrancenet.com/perfume/{brand_slug}/{name_slug}"
        
        results.append(result)
    
    # Sort by score and return top results
    results.sort(key=lambda x: x['score_total'], reverse=True)
    return results[:top_n]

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
        # Load data if needed
        load_csv_data()
        
        try:
            # Read request body
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            request_data = json.loads(post_data.decode('utf-8'))
            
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
            
            # Filter to include both requested gender and unisex - EXACT same as main.py
            if 'sex' in df.columns:
                filtered_df = df[df['sex'].isin([gender, 'unisex'])]
            else:
                filtered_df = df
            
            # Use the REAL recommendation engine from main.py
            results = recommend_with_weighted_signals(
                preferred_notes=preferred_notes,
                preferred_accords=preferred_accords,
                dry_down_notes=dry_down_notes[:3],
                df=filtered_df,
                mapping=_data_cache["mapping"],
                top_n=top_n * 2,
                commonality_preference_1_to_5=commonality,
                owned_perfumes=owned_perfumes,
                # Owned perfumes are automatically excluded by the engine
            )
            
            # Add longevity filtering with regex-based checks to avoid false positives
            for r in results:
                name = r.get("name", "").lower()
                # Use regex with word boundaries to avoid false positives like "Edition" matching "edt"
                if re.search(r'\bedt\b|toilette', name):
                    r["longevity"] = 1
                elif re.search(r'\bparfum\b|\bextrait\b', name):
                    r["longevity"] = 3
                else:
                    r["longevity"] = 2
            
            if longevity != "any":
                target = {"edt": 1, "edp": 2, "extrait": 3}[longevity]
                results = [r for r in results if r["longevity"] == target]
            
            # Remove duplicates and add links - EXACT same as main.py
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
            
            # Convert to proper format and limit results - EXACT same as main.py
            recommendations = unique[:top_n]
            
            # Transform to match RecommendItem schema EXACTLY
            formatted_results = []
            for r in recommendations:
                # Ensure ALL fields match RecommendItem schema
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
            
            response = {
                "gender": gender,
                "results": formatted_results
            }
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            logger.error(f"Recommendation failed: {str(e)}")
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
        # For testing purposes, allow GET requests
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self._set_cors_headers()
        self.end_headers()
        
        response = {
            "message": "POST to this endpoint with recommendation parameters",
            "example": {
                "gender": "women",
                "preferred_accords": ["floral", "fresh"],
                "preferred_notes": ["rose", "jasmine"],
                "top_n": 5
            }
        }
        
        self.wfile.write(json.dumps(response).encode())
    
    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

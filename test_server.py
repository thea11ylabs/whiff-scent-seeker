#!/usr/bin/env python3

import sys
import os
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
from urllib.parse import urlparse, parse_qs

# Add the api directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'api'))

class TestRequestHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        """Override to reduce noise in logs"""
        pass
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        # Route to appropriate handler
        if path == '/api/health' or path == '/health':
            self.handle_health()
        elif path == '/api/options' or path == '/options':
            self.handle_options()
        elif path == '/api/brands' or path == '/brands':
            self.handle_brands()
        elif path == '/api/recommend' or path == '/recommend':
            self.handle_recommend_get()
        elif path.startswith('/api/brands/') or path.startswith('/brands/'):
            # Handle /api/brands/{brand_name}/perfumes or /brands/{brand_name}/perfumes
            self.handle_brand_perfumes_new(path)
        else:
            self.send_404()
    
    def do_POST(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/api/recommend' or path == '/recommend':
            self.handle_recommend_post()
        else:
            self.send_404()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def handle_health(self):
        try:
            import health
            # Create a mock handler instance and call the method
            health_handler = health.handler
            
            # Mock the handler methods
            response_data = None
            status_code = 200
            headers = {'Content-type': 'application/json', 'Access-Control-Allow-Origin': '*'}
            
            # Simulate the health check
            api_dir = os.path.join(os.path.dirname(__file__), 'api')
            women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
            men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
            master_csv = os.path.join(os.path.dirname(__file__), "fragrancenet_master_df.csv")
            
            data_available = (
                (os.path.exists(women_csv) and os.path.exists(men_csv)) or
                os.path.exists(master_csv)
            )
            
            response_data = {
                "status": "ok",
                "message": f"Health check successful - {'CSV data available' if data_available else 'Using mock data'}",
                "data_loaded": data_available,
                "mapping_loaded": True,
                "csv_files_found": {
                    "women_csv": os.path.exists(women_csv),
                    "men_csv": os.path.exists(men_csv),
                    "master_csv": os.path.exists(master_csv)
                }
            }
            
            self.send_response(status_code)
            for key, value in headers.items():
                self.send_header(key, value)
            self.end_headers()
            self.wfile.write(json.dumps(response_data).encode())
            
        except Exception as e:
            self.send_error(500, f"Health check failed: {str(e)}")
    
    def handle_options(self):
        try:
            import options
            
            # Parse query parameters
            parsed_path = urlparse(self.path)
            query_params = parse_qs(parsed_path.query)
            gender = query_params.get('gender', ['women'])[0]
            
            if gender not in ['women', 'men']:
                gender = 'women'
            
            # Load data and extract options
            options.load_csv_data()
            df = options._data_cache[gender]
            
            if df is None or df.empty:
                raise Exception(f"{gender} data not available")
            
            # Extract accords
            accords_set = set()
            if 'main_accords' in df.columns:
                for val in df["main_accords"].astype(str).fillna(""):
                    if val and val != "nan":
                        for token in val.split(","):
                            tok = token.strip().lower()
                            if tok and len(tok) > 1:
                                accords_set.add(tok)
            
            # Extract notes
            notes = options.extract_all_notes(df)
            
            # Extract perfume names
            perfume_names = []
            if 'name' in df.columns:
                for name in df["name"].dropna().unique():
                    if isinstance(name, str) and name.strip():
                        perfume_names.append(name.strip())
            
            response_data = {
                "gender": gender,
                "accords": sorted(accords_set),
                "notes": notes,
                "perfume_names": sorted(perfume_names)
            }
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(response_data).encode())
            
        except Exception as e:
            self.send_error(500, f"Options failed: {str(e)}")
    
    def handle_brands(self):
        try:
            import brands
            
            # Parse query parameters
            parsed_path = urlparse(self.path)
            query_params = parse_qs(parsed_path.query)
            search_query = query_params.get('q', [''])[0].strip()
            limit = min(int(query_params.get('limit', ['50'])[0]), 200)
            
            # Load data and get brands
            brands.load_csv_data()
            all_brands = brands.get_all_brands()
            
            # Filter by search query if provided
            if search_query:
                query_lower = search_query.lower()
                filtered_brands = [
                    brand for brand in all_brands 
                    if query_lower in brand["name"].lower()
                ]
                filtered_brands.sort(key=lambda x: (
                    not x["name"].lower().startswith(query_lower),
                    -x["count"]
                ))
            else:
                filtered_brands = all_brands
            
            # Apply limit
            result_brands = filtered_brands[:limit]
            
            response_data = {
                "brands": result_brands,
                "total": len(filtered_brands),
                "query": search_query if search_query else None
            }
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(response_data).encode())
            
        except Exception as e:
            self.send_error(500, f"Brands failed: {str(e)}")
    
    def handle_brand_perfumes_new(self, path):
        """Handle /api/brands/{brand_name}/perfumes using new brand_perfumes module"""
        try:
            # Parse the path to extract brand name
            path_parts = [part for part in path.split('/') if part]
            
            # Find brand name and validate route structure
            if len(path_parts) >= 3:
                if path_parts[0] == 'api' and path_parts[1] == 'brands' and path_parts[3] == 'perfumes':
                    brand_name = path_parts[2]
                elif path_parts[0] == 'brands' and path_parts[2] == 'perfumes':
                    brand_name = path_parts[1]
                else:
                    self.send_404()
                    return
            else:
                self.send_404()
                return
            
            # Parse query parameters
            parsed_path = urlparse(self.path)
            query_params = parse_qs(parsed_path.query)
            gender = query_params.get('gender', [None])[0]
            limit = min(int(query_params.get('limit', ['100'])[0]), 500)
            
            # Validate gender parameter
            if gender and gender not in ['women', 'men']:
                gender = None
            
            print(f"[TEST-SERVER] Brand perfumes request: brand='{brand_name}', gender={gender}, limit={limit}")
            
            # Use the new brand_perfumes module
            import brand_perfumes
            brand_perfumes.load_csv_data()
            
            perfumes = brand_perfumes.get_brand_perfumes(brand_name, gender, limit)
            
            response_data = {
                "brand": brand_name,
                "perfumes": perfumes,
                "total": len(perfumes),
                "returned": len(perfumes)
            }
            
            print(f"[TEST-SERVER] Returning {len(perfumes)} perfumes for '{brand_name}'")
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(response_data).encode())
            
        except Exception as e:
            print(f"[TEST-SERVER] Brand perfumes error: {str(e)}")
            self.send_error(500, f"Brand perfumes fetch failed: {str(e)}")
    
    def handle_recommend_get(self):
        response_data = {
            "message": "POST to this endpoint with recommendation parameters",
            "example": {
                "gender": "women",
                "preferred_accords": ["floral", "fresh"],
                "preferred_notes": ["rose", "jasmine"],
                "top_n": 5
            }
        }
        
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(response_data).encode())
    
    def handle_recommend_post(self):
        try:
            import recommend
            
            # Read request body
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            request_data = json.loads(post_data.decode('utf-8'))
            
            # Extract ALL parameters like the Vercel function
            gender = request_data.get('gender', 'women')
            preferred_accords = request_data.get('preferred_accords', [])
            preferred_notes = request_data.get('preferred_notes', [])
            dry_down_notes = request_data.get('dry_down_notes', [])
            commonality = request_data.get('commonality', 3)
            longevity = request_data.get('longevity', 'any')
            owned_perfumes = request_data.get('owned_perfumes', [])
            exclude_perfumes = request_data.get('exclude_perfumes', [])
            top_n = min(request_data.get('top_n', 10), 20)
            
            if gender not in ['women', 'men']:
                gender = 'women'
            
            # Load data 
            recommend.load_csv_data()
            df = recommend._data_cache[gender]
            
            if df is None or df.empty:
                raise Exception(f"{gender} data not available")
            
            # EXACT validation from main.py and Vercel function
            if not (preferred_accords or preferred_notes or owned_perfumes):
                raise Exception("Please provide at least one preference (accords, notes, or owned perfumes)")
            
            # Filter to include both requested gender and unisex
            if 'sex' in df.columns:
                filtered_df = df[df['sex'].isin([gender, 'unisex'])]
            else:
                filtered_df = df
            
            # Use the REAL recommendation engine like Vercel function
            from app.recommender.fragrance_recommender import recommend_with_weighted_signals
            results = recommend_with_weighted_signals(
                preferred_notes=preferred_notes,
                preferred_accords=preferred_accords,
                dry_down_notes=dry_down_notes[:3],
                df=filtered_df,
                mapping=recommend._data_cache["mapping"],
                top_n=top_n * 2,
                commonality_preference_1_to_5=commonality,
                owned_perfumes=owned_perfumes,
                exclude_perfumes=exclude_perfumes,
            )
            
            # Add longevity filtering
            for r in results:
                name = r.get("name", "").lower()
                r["longevity"] = 1 if "edt" in name or "toilette" in name else 3 if "parfum" in name or "extrait" in name else 2
            
            if longevity != "any":
                target = {"edt": 1, "edp": 2, "extrait": 3}[longevity]
                results = [r for r in results if r["longevity"] == target]
            
            # Remove duplicates and add links
            import pandas as pd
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
                            r["link"] = f"https://www.fragrantica.com/perfume/{brand_slug}/{name_slug}.html"
                    else:
                        brand_slug = r["brand"].lower().replace(" ", "-")
                        name_slug = r["name"].lower().replace(" ", "-").replace("-edt", "").replace("-edp", "").replace("-parfum", "").strip("-")
                        r["link"] = f"https://www.fragrantica.com/perfume/{brand_slug}/{name_slug}.html"
                    
                    # Keep debug scores in test server (don't remove them)
                    unique.append(r)
            
            # Transform to match RecommendItem schema EXACTLY like Vercel function
            formatted_results = []
            for r in unique[:top_n]:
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
                    "rating_score": r.get("rating_score", 0.0),
                    "w_comm": r.get("w_comm", 0.0),
                    "w_long": r.get("w_long"),
                    "longevity": r.get("longevity"),
                    "link": r.get("link")
                }
                formatted_results.append(formatted_item)
            
            response_data = {
                "gender": gender,
                "results": formatted_results
            }
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(response_data).encode())
            
        except Exception as e:
            self.send_error(500, f"Recommendation failed: {str(e)}")
    
    def send_404(self):
        self.send_error(404, "Endpoint not found")

def main():
    server_address = ('localhost', 8001)
    httpd = HTTPServer(server_address, TestRequestHandler)
    
    print(f"🚀 Test server starting at http://{server_address[0]}:{server_address[1]}")
    print("Available endpoints:")
    print("  GET  /api/health")
    print("  GET  /api/options?gender=women")
    print("  GET  /api/brands?q=chanel&limit=10")
    print("  POST /api/recommend")
    print("\\nPress Ctrl+C to stop")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\\n🛑 Server stopped")
        httpd.shutdown()

if __name__ == "__main__":
    main()

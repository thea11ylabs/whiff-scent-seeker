from http.server import BaseHTTPRequestHandler
import json
import os
try:
    from utils.cors import set_cors_headers
except ImportError:
    # Fallback if utils not available
    def set_cors_headers(handler, origin=None):
        handler.send_header('Access-Control-Allow-Origin', '*')

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Check for CSV data availability
        api_dir = os.path.dirname(__file__)
        women_csv = os.path.join(api_dir, "women_sellers_with_full_details_final.csv")
        men_csv = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
        master_csv = os.path.join(os.path.dirname(api_dir), "fragrancenet_master_df.csv")
        
        data_available = (
            (os.path.exists(women_csv) and os.path.exists(men_csv)) or
            os.path.exists(master_csv)
        )
        
        self.send_response(200 if data_available else 500)
        self.send_header('Content-type', 'application/json')
        
        # Use hostname validation for CORS
        origin = self.headers.get('Origin')
        set_cors_headers(self, origin)
        
        self.end_headers()
        
        response = {
            "status": "ok" if data_available else "error",
            "message": f"Health check - {'CSV data available' if data_available else 'CSV data not found'}",
            "data_loaded": data_available,
            "mapping_loaded": data_available,
            "csv_files_found": {
                "women_csv": os.path.exists(women_csv),
                "men_csv": os.path.exists(men_csv),
                "master_csv": os.path.exists(master_csv)
            }
        }
        
        self.wfile.write(json.dumps(response).encode())
        return

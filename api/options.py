import sys
import os
from http.server import BaseHTTPRequestHandler

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from utils.data_manager import get_data_manager
    from utils.response_helpers import (
        send_json_response, 
        send_error_response, 
        send_options_response,
        get_query_param,
        options_error_response
    )
    from models.api_models import OptionsResponse
except ImportError:
    # Fallback for serverless
    from .utils.data_manager import get_data_manager
    from .utils.response_helpers import (
        send_json_response, 
        send_error_response, 
        send_options_response,
        get_query_param,
        options_error_response
    )
    from .models.api_models import OptionsResponse

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        """Handle GET requests for options data."""
        dm = get_data_manager()
        
        # Extract gender parameter
        gender = get_query_param(self, 'gender', 'women')
        if gender not in ['women', 'men']:
            gender = 'women'
        
        try:
            # Get filtered dataframe (includes unisex)
            df = dm.get_filtered_dataframe(gender)
            
            # Extract accords
            accords_set = set()
            if 'main_accords' in df.columns:
                for val in df["main_accords"].astype(str).fillna(""):
                    if val and val != "nan":
                        for token in val.split(","):
                            tok = token.strip().lower()
                            if tok and len(tok) > 1:
                                accords_set.add(tok)
            
            # Extract notes using DataManager method
            notes = dm.extract_all_notes(df)
            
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
            
            send_json_response(self, response)
            
        except Exception as e:
            send_error_response(self, f"Options fetch failed: {str(e)}", 500,
                               options_error_response(str(e), gender))
    
    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        send_options_response(self)

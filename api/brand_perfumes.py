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
        perfumes_error_response
    )
    from models.api_models import BrandPerfumesResponse, PerfumeItem
except ImportError:
    # Fallback for serverless
    from .utils.data_manager import get_data_manager
    from .utils.response_helpers import (
        send_json_response, 
        send_error_response, 
        send_options_response,
        get_query_param,
        perfumes_error_response
    )
    from .models.api_models import BrandPerfumesResponse, PerfumeItem

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        """Handle GET requests for brand perfumes."""
        dm = get_data_manager()
        
        # Extract brand name from query parameter (set by vercel.json rewrite)
        brand_name = get_query_param(self, 'brand', '').strip()
        
        if not brand_name:
            send_error_response(self, "Brand name is required", 400, 
                               perfumes_error_response("Brand name is required"))
            return
        
        # Extract other parameters
        gender = get_query_param(self, 'gender', None)
        if gender not in ['women', 'men']:
            gender = None
        
        try:
            limit = min(int(get_query_param(self, 'limit', 100)), 500)  # Cap at 500
        except (ValueError, TypeError):
            limit = 100
        
        try:
            # Use DataManager's built-in brand perfumes method
            perfumes = dm.get_brand_perfumes(brand_name, gender, limit)
            
            response = {
                "brand": brand_name,
                "perfumes": perfumes,
                "total": len(perfumes),
                "returned": len(perfumes)
            }
            
            send_json_response(self, response)
            
        except Exception as e:
            send_error_response(self, f"Brand perfumes fetch failed: {str(e)}", 500,
                               perfumes_error_response(str(e), brand_name))
    
    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        send_options_response(self)

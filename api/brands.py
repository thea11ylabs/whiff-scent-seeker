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
        brands_error_response
    )
    from core.fragrance_operations import filter_brands_by_query
    from models.api_models import BrandsResponse, BrandItem
except ImportError:
    # Fallback for serverless
    from .utils.data_manager import get_data_manager
    from .utils.response_helpers import (
        send_json_response, 
        send_error_response, 
        send_options_response,
        get_query_param,
        brands_error_response
    )
    from .core.fragrance_operations import filter_brands_by_query
    from .models.api_models import BrandsResponse, BrandItem

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        """Handle GET requests for brands."""
        dm = get_data_manager()
        
        # Extract parameters
        search_query = get_query_param(self, 'q', '').strip()
        try:
            limit = min(int(get_query_param(self, 'limit', 50)), 200)  # Cap at 200
        except (ValueError, TypeError):
            limit = 50
        
        try:
            # Get all brands from DataManager
            all_brands = dm.get_all_brands()
            
            # Filter using shared business logic
            filtered_brands = filter_brands_by_query(all_brands, search_query, limit)
            
            response = {
                "brands": filtered_brands,
                "total": len(filtered_brands),
                "query": search_query if search_query else None
            }
            
            send_json_response(self, response)
            
        except Exception as e:
            send_error_response(self, f"Brand search failed: {str(e)}", 500,
                               brands_error_response(str(e), search_query))
    
    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        send_options_response(self)

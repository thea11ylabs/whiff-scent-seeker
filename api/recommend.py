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
        parse_request_body,
        recommend_error_response
    )
    from core.fragrance_operations import (
        get_recommendations,
        validate_recommendation_request
    )
    from models.api_models import RecommendRequest, RecommendResponse, RecommendItem
except ImportError:
    # Fallback for serverless
    from .utils.data_manager import get_data_manager
    from .utils.response_helpers import (
        send_json_response, 
        send_error_response, 
        send_options_response,
        parse_request_body,
        recommend_error_response
    )
    from .core.fragrance_operations import (
        get_recommendations,
        validate_recommendation_request
    )
    from .models.api_models import RecommendRequest, RecommendResponse, RecommendItem


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        """Handle recommendation POST requests."""
        dm = get_data_manager()
        
        try:
            # Parse request body
            request_data = parse_request_body(self)
            
            # Validate request
            validation_error = validate_recommendation_request(request_data)
            if validation_error:
                send_error_response(self, validation_error, 400, 
                                   recommend_error_response(validation_error))
                return
            
            # Extract parameters
            gender = request_data.get('gender', 'women')
            preferred_accords = request_data.get('preferred_accords', [])
            preferred_notes = request_data.get('preferred_notes', [])
            dry_down_notes = request_data.get('dry_down_notes', [])
            commonality = request_data.get('commonality', 3)
            longevity = request_data.get('longevity', 'any')
            top_n = request_data.get('top_n', 10)
            owned_perfumes = request_data.get('owned_perfumes', [])
            price_range = request_data.get('price_range')  # Extract price range (not implemented yet)
            
            # Get filtered dataset
            df = dm.get_filtered_dataframe(gender)
            mapping = dm.get_mapping()
            
            # Get recommendations using shared business logic
            results = get_recommendations(
                preferred_notes=preferred_notes,
                preferred_accords=preferred_accords,
                dry_down_notes=dry_down_notes,
                df=df,
                mapping=mapping,
                top_n=top_n,
                commonality=commonality,
                longevity_filter=longevity,
                owned_perfumes=owned_perfumes,
                use_simple_longevity=True  # Faster for serverless
            )
            
            # Results are already clean and formatted - no need for post-processing!
            response = {
                "gender": gender,
                "results": results  # Data is clean from the start
            }
            
            send_json_response(self, response)
            
        except Exception as e:
            send_error_response(self, f"Recommendation failed: {str(e)}", 500,
                               recommend_error_response(str(e)))
    
    def do_GET(self):
        """Handle GET requests with usage info."""
        response = {
            "message": "POST to this endpoint with recommendation parameters",
            "example": {
                "gender": "women",
                "preferred_accords": ["floral", "fresh"],
                "preferred_notes": ["rose", "jasmine"],
                "top_n": 5
            }
        }
        send_json_response(self, response)
    
    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        send_options_response(self)

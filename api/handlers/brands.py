import json
import sys
import os
from urllib.parse import parse_qs

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from api.lib.utils.data_manager import get_data_manager
    from api.lib.core.fragrance_operations import filter_brands_by_query
except ImportError:
    # Fallback for different import contexts
    from api.lib.utils.data_manager import get_data_manager
    from api.lib.core.fragrance_operations import filter_brands_by_query

def get_query_param(request, param, default=''):
    """Extract query parameter from request"""
    if hasattr(request, 'args') and param in request.args:
        value = request.args[param]
        return value[0] if isinstance(value, list) else value
    elif hasattr(request, 'query') and param in request.query:
        value = request.query[param]
        return value[0] if isinstance(value, list) else value
    elif hasattr(request.url, 'query'):
        parsed = parse_qs(request.url.query)
        if param in parsed:
            return parsed[param][0]
    return default

def handler(request):
    """Handle brands requests."""
    try:
        # CORS handling
        if request.method == 'OPTIONS':
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': ''
            }
        
        dm = get_data_manager()
        
        # Extract parameters
        search_query = get_query_param(request, 'q', '').strip()
        try:
            limit = min(int(get_query_param(request, 'limit', 50)), 200)  # Cap at 200
        except (ValueError, TypeError):
            limit = 50
        
        # Get all brands from DataManager
        all_brands = dm.get_all_brands()
        
        # Filter using shared business logic
        filtered_brands = filter_brands_by_query(all_brands, search_query, limit)
        
        response = {
            "brands": filtered_brands,
            "total": len(filtered_brands),
            "query": search_query if search_query else None
        }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps(response)
        }
        
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps({
                'error': 'Brand search failed',
                'message': str(e)
            })
        }

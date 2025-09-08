import json
import sys
import os
from urllib.parse import parse_qs

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from api.lib.utils.data_manager import get_data_manager
except ImportError:
    # Fallback for different import contexts
    from api.lib.utils.data_manager import get_data_manager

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
    """Handle brand perfumes requests."""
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
        brand = get_query_param(request, 'brand', '').strip()
        if not brand:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'error': 'Missing brand parameter',
                    'message': 'Brand parameter is required'
                })
            }
        
        try:
            limit = min(int(get_query_param(request, 'limit', 50)), 200)  # Cap at 200
        except (ValueError, TypeError):
            limit = 50
        
        # Get perfumes for the brand
        perfumes = dm.get_brand_perfumes(brand, limit)
        
        if not perfumes:
            return {
                'statusCode': 404,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'error': 'Brand not found',
                    'message': f'No perfumes found for brand: {brand}',
                    'brand': brand,
                    'perfumes': [],
                    'total': 0
                })
            }
        
        response = {
            'brand': brand,
            'perfumes': perfumes,
            'total': len(perfumes)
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
                'error': 'Brand perfumes retrieval failed',
                'message': str(e)
            })
        }
